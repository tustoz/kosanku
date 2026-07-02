import 'package:dio/dio.dart';
import '../constants/api_constants.dart';
import '../storage/secure_storage.dart';

class ApiClient {
  static final Dio _dio = Dio(
    BaseOptions(
      baseUrl: ApiConstants.baseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 30),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Accept-Language': 'id',
      },
    ),
  );

  static Dio get dio => _dio;

  static void init() {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await SecureStorage.getAccessToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          return handler.next(options);
        },
        onError: (error, handler) async {
          if (error.response?.statusCode == 401) {
            final refreshToken = await SecureStorage.getRefreshToken();
            if (refreshToken != null) {
              try {
                final response = await _dio.post(
                  ApiConstants.refresh,
                  data: {'refresh_token': refreshToken},
                  options: Options(headers: {}),
                );
                final newAccess = response.data['data']['access_token'] as String;
                final newRefresh = response.data['data']['refresh_token'] as String;
                await SecureStorage.saveTokens(
                  accessToken: newAccess,
                  refreshToken: newRefresh,
                );
                error.requestOptions.headers['Authorization'] = 'Bearer $newAccess';
                final retryResponse = await _dio.fetch(error.requestOptions);
                return handler.resolve(retryResponse);
              } catch (_) {
                await SecureStorage.clearAll();
              }
            }
          }
          return handler.next(error);
        },
      ),
    );
  }
}
