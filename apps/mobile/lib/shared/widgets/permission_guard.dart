import 'package:flutter/material.dart';
import '../../features/auth/domain/entities/user_entity.dart';
import '../../core/utils/permission_helper.dart';

class PermissionGuard extends StatelessWidget {
  final String permission;
  final UserEntity? user;
  final Widget child;
  final Widget? fallback;

  const PermissionGuard({
    super.key,
    required this.permission,
    required this.user,
    required this.child,
    this.fallback,
  });

  @override
  Widget build(BuildContext context) {
    if (!PermissionHelper.hasPermission(user, permission)) {
      return fallback ?? const SizedBox.shrink();
    }
    return child;
  }
}
