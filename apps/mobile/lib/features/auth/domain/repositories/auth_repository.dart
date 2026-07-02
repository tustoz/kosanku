import 'package:dartz/dartz.dart';
import '../../../../core/errors/failures.dart';
import '../entities/user_entity.dart';

abstract class AuthRepository {
  Future<Either<Failure, Map<String, dynamic>>> login({
    required String email,
    required String password,
    String? deviceInfo,
  });

  Future<Either<Failure, void>> logout(String refreshToken);

  Future<Either<Failure, Map<String, dynamic>>> refreshToken(String refreshToken);

  Future<Either<Failure, void>> forgotPassword(String email);

  Future<Either<Failure, void>> resetPassword({
    required String token,
    required String password,
  });

  Future<Either<Failure, UserEntity>> getMe();
}
