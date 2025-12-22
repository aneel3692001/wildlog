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
  Future<Map<String, dynamic>> register(Map<String, dynamic> data) async {
    final response = await _dio.post('/api/v1/auth/register', data: data);
    return response.data;
  }

  Future<Map<String, dynamic>> verify(String token) async {
    final response =
        await _dio.post('/api/v1/auth/verify', data: {'token': token});
    return response.data;
  }

  Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await _dio.post('/api/v1/auth/login', data: {
      'email': email,
      'password': password,
    });
    final token = response.data['access_token'];
    await _storage.write(key: 'auth_token', value: token);
    return response.data;
  }

  Future<void> logout() async {
    await _storage.delete(key: 'auth_token');
  }

  // Sighting Methods
  Future<List<dynamic>> getMySightings() async {
    final response = await _dio.get('/api/v1/sightings/my');
    return response.data;
  }

  Future<Map<String, dynamic>> createSighting(Map<String, dynamic> data) async {
    final response = await _dio.post('/api/v1/sightings', data: data);
    return response.data;
  }

  // Metadata Methods
  Future<List<dynamic>> getSpecies() async {
    final response = await _dio.get('/api/v1/species');
    return response.data;
  }

  Future<List<dynamic>> getProtectedAreas() async {
    final response = await _dio.get('/api/v1/places/protected-areas');
    return response.data;
  }

  Future<List<dynamic>> getGates(String paId) async {
    final response =
        await _dio.get('/api/v1/places/protected-areas/$paId/gates');
    return response.data;
  }

  // Hotspot Methods
  Future<List<dynamic>> getHotspots(
      {String? speciesId, String window = '7d'}) async {
    final response =
        await _dio.get('/api/v1/sightings/hotspots', queryParameters: {
      if (speciesId != null) 'speciesId': speciesId,
      'window': window,
    });
    return response.data;
  }
}
