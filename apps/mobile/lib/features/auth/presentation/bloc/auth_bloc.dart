import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';
import '../../domain/entities/user_entity.dart';
import '../../domain/repositories/auth_repository.dart';
import '../../../../core/storage/secure_storage.dart';
import '../../data/models/user_model.dart';

part 'auth_event.dart';
part 'auth_state.dart';

class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final AuthRepository authRepository;

  AuthBloc({required this.authRepository}) : super(const AuthInitial()) {
    on<AuthCheckStatus>(_onCheckStatus);
    on<AuthLoginRequested>(_onLoginRequested);
    on<AuthLogoutRequested>(_onLogoutRequested);
  }

  Future<void> _onCheckStatus(AuthCheckStatus event, Emitter<AuthState> emit) async {
    final token = await SecureStorage.getAccessToken();
    final userJson = await SecureStorage.getUser();
    if (token != null && userJson != null) {
      final user = UserModel.fromJson(userJson);
      final rt = await SecureStorage.getRefreshToken() ?? '';
      emit(AuthAuthenticated(user: user, accessToken: token, refreshToken: rt));
    } else {
      emit(const AuthUnauthenticated());
    }
  }

  Future<void> _onLoginRequested(AuthLoginRequested event, Emitter<AuthState> emit) async {
    emit(const AuthLoading());
    final result = await authRepository.login(
      email: event.email,
      password: event.password,
      deviceInfo: event.deviceInfo,
    );
    await result.fold(
      (failure) async => emit(AuthFailureState(failure.message)),
      (data) async {
        final user = UserModel.fromJson(data['user'] as Map<String, dynamic>);
        await SecureStorage.saveTokens(
          accessToken: data['access_token'] as String,
          refreshToken: data['refresh_token'] as String,
        );
        await SecureStorage.saveUser(user.toJson());
        emit(AuthAuthenticated(
          user: user,
          accessToken: data['access_token'] as String,
          refreshToken: data['refresh_token'] as String,
        ));
      },
    );
  }

  Future<void> _onLogoutRequested(AuthLogoutRequested event, Emitter<AuthState> emit) async {
    final rt = await SecureStorage.getRefreshToken() ?? '';
    await authRepository.logout(rt);
    await SecureStorage.clearAll();
    emit(const AuthUnauthenticated());
  }
}
