import '../../../core/network/api_client.dart';
import '../../../core/constants/api_constants.dart';
import '../domain/entities/user_entity.dart';

class AuthRemoteDatasource {
  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
    String? deviceInfo,
  }) async {
    final response = await ApiClient.dio.post(ApiConstants.login, data: {
      'email': email,
      'password': password,
      if (deviceInfo != null) 'device_info': deviceInfo,
    });
    return response.data['data'] as Map<String, dynamic>;
  }

  Future<void> logout(String refreshToken) async {
    await ApiClient.dio.post(ApiConstants.logout, data: {'refresh_token': refreshToken});
  }

  Future<void> forgotPassword(String email) async {
    await ApiClient.dio.post(ApiConstants.forgotPassword, data: {'email': email});
  }

  Future<void> resetPassword({required String token, required String password}) async {
    await ApiClient.dio.post(ApiConstants.resetPassword, data: {'token': token, 'password': password});
  }

  Future<Map<String, dynamic>> refreshToken(String token) async {
    final response = await ApiClient.dio.post(ApiConstants.refresh, data: {'refresh_token': token});
    return response.data['data'] as Map<String, dynamic>;
  }

  Future<UserEntity> getMe() async {
    final response = await ApiClient.dio.get(ApiConstants.me);
    return UserEntity.fromJson(response.data['data'] as Map<String, dynamic>);
  }

  Future<UserEntity> updateProfile(Map<String, dynamic> data) async {
    final response = await ApiClient.dio.patch(ApiConstants.usersMe, data: data);
    return UserEntity.fromJson(response.data['data'] as Map<String, dynamic>);
  }

  Future<void> changePassword({required String currentPassword, required String newPassword}) async {
    await ApiClient.dio.patch('${ApiConstants.usersMe}/password', data: {
      'current_password': currentPassword,
      'new_password': newPassword,
    });
  }
}
