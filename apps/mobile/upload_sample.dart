import 'dart:io';
import 'package:http/http.dart' as http;
import 'dart:convert';

/// Sample Dart function to handle the MinIO presigned upload flow for WildLog.
/// This flow ensures no S3 credentials are stored in the Flutter app.
Future<void> uploadSightingMedia({
  required String sightingId,
  required File file,
  required String authToken,
  required String baseUrl,
}) async {
  final fileName = file.path.split('/').last;
  final sizeBytes = await file.length();
  final contentType = _getContentType(fileName);

  // 1. Request Presigned URL
  final presignResponse = await http.post(
    Uri.parse('$baseUrl/api/v1/sightings/$sightingId/media/presign'),
    headers: {
      'Authorization': 'Bearer $authToken',
      'Content-Type': 'application/json',
    },
    body: jsonEncode({
      'filename': fileName,
      'contentType': contentType,
      'sizeBytes': sizeBytes,
    }),
  );

  if (presignResponse.statusCode != 201) {
    throw Exception('Failed to get presigned URL: ${presignResponse.body}');
  }

  final presignData = jsonDecode(presignResponse.body);
  final uploadUrl = presignData['uploadUrl'];
  final objectKey = presignData['objectKey'];

  // 2. Direct PUT Upload to MinIO
  final uploadResponse = await http.put(
    Uri.parse(uploadUrl),
    body: await file.readAsBytes(),
    headers: {
      'Content-Type': contentType,
    },
  );

  if (uploadResponse.statusCode != 200) {
    throw Exception('Failed to upload to MinIO: ${uploadResponse.body}');
  }

  // Extract ETag from response headers
  final etag = uploadResponse.headers['etag'] ?? '';

  // 3. Confirm Upload with Backend
  final confirmResponse = await http.post(
    Uri.parse('$baseUrl/api/v1/sightings/$sightingId/media/confirm'),
    headers: {
      'Authorization': 'Bearer $authToken',
      'Content-Type': 'application/json',
    },
    body: jsonEncode({
      'objectKey': objectKey,
      'contentType': contentType,
      'sizeBytes': sizeBytes,
      'etag': etag,
    }),
  );

  if (confirmResponse.statusCode != 201) {
    throw Exception('Failed to confirm upload: ${confirmResponse.body}');
  }

  final confirmData = jsonDecode(confirmResponse.body);
  print('Upload complete! Media ID: ${confirmData['mediaId']}');
  print('Read URL: ${confirmData['readUrl']}');
}

String _getContentType(String fileName) {
  if (fileName.endsWith('.jpg') || fileName.endsWith('.jpeg'))
    return 'image/jpeg';
  if (fileName.endsWith('.png')) return 'image/png';
  return 'application/octet-stream';
}
