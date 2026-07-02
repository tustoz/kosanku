import '../../features/auth/domain/entities/user_entity.dart';

class PermissionHelper {
  static bool hasPermission(UserEntity? user, String permission) {
    return user?.permissions.contains(permission) ?? false;
  }

  static bool hasAnyPermission(UserEntity? user, List<String> permissions) {
    if (user == null) return false;
    return permissions.any((p) => user.permissions.contains(p));
  }
}
