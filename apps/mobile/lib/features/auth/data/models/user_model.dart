import '../../domain/entities/user_entity.dart';

// UserModel extends UserEntity and delegates JSON parsing/serialization.
// UserEntity already has fromJson/toJson — UserModel just re-exports them.
class UserModel extends UserEntity {
  const UserModel({
    required super.id,
    required super.fullName,
    required super.email,
    required super.role,
    required super.permissions,
    super.phone,
    super.avatarUrl,
    super.languagePreference,
    super.isActive,
    super.isSuspended,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    final entity = UserEntity.fromJson(json);
    return UserModel(
      id: entity.id,
      fullName: entity.fullName,
      email: entity.email,
      role: entity.role,
      permissions: entity.permissions,
      phone: entity.phone,
      avatarUrl: entity.avatarUrl,
      languagePreference: entity.languagePreference,
      isActive: entity.isActive,
      isSuspended: entity.isSuspended,
    );
  }
}
