class ServerException implements Exception {
  final String message;
  final int? statusCode;
  final String? code;
  const ServerException({required this.message, this.statusCode, this.code});
}

class NetworkException implements Exception {
  final String message;
  const NetworkException({this.message = 'Tidak ada koneksi internet.'});
}

class CacheException implements Exception {
  final String message;
  const CacheException({this.message = 'Gagal membaca data lokal.'});
}

class AuthException implements Exception {
  final String message;
  const AuthException({required this.message});
}

class PermissionException implements Exception {
  final String message;
  const PermissionException({this.message = 'Anda tidak memiliki izin.'});
}
