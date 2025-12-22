import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

final apiServiceProvider = Provider((ref) => ApiService());

class ApiService {
  final Dio _dio = Dio(BaseOptions(
    baseUrl: 'http://localhost:3000', // Update for physical device testing
  ));
  final _storage = const FlutterSecureStorage();

  ApiService() {
    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _storage.read(key: 'auth_token');
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
    ));
  }

  // Auth Methods
  async Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await _dio.post('/auth/login', data: {
      'email': email,
      'password': password,
    });
    final token = response.data['access_token'];
    await _storage.write(key: 'auth_token', value: token);
    return response.data;
  }

  // Sighting Methods
  async Future<List<dynamic>> getMySightings() async {
    final response = await _dio.get('/sightings/my');
    return response.data;
  }

  async Future<Map<String, dynamic>> createSighting(Map<String, dynamic> data) async {
    final response = await _dio.post('/sightings', data: data);
    return response.data;
  }

  async Future<void> uploadMedia(String sightingId, String filePath) async {
    String fileName = filePath.split('/').last;
    FormData formData = FormData.fromMap({
      "file": await MultipartFile.fromFile(filePath, filename: fileName),
    });
    await _dio.post('/sightings/$sightingId/media', data: formData);
  }

  // Hotspot Methods
  async Future<List<dynamic>> getHotspots({String? speciesId, String window = '7d'}) async {
    final response = await _dio.get('/sightings/hotspots', queryParameters: {
      if (speciesId != null) 'speciesId': speciesId,
      'window': window,
    });
    return response.data;
  }
}
