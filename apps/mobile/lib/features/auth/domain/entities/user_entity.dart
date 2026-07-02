class UserEntity {
  final String id;
  final String fullName;
  final String email;
  final String? phone;
  final String role;
  final String? avatarUrl;
  final String languagePreference;
  final List<String> permissions;
  final bool isActive;
  final bool isSuspended;

  const UserEntity({
    required this.id,
    required this.fullName,
    required this.email,
    this.phone,
    required this.role,
    this.avatarUrl,
    this.languagePreference = 'id',
    this.permissions = const [],
    this.isActive = true,
    this.isSuspended = false,
  });

  bool hasPermission(String permission) => permissions.contains(permission);

  bool get isOwner => role == 'owner';
  bool get isSecurity => role == 'security';
  bool get isTenant => role == 'tenant';
  bool get isSuperAdmin => role == 'super_admin';

  factory UserEntity.fromJson(Map<String, dynamic> json) {
    return UserEntity(
      id: json['id'] ?? json['_id'] ?? '',
      fullName: json['full_name'] ?? '',
      email: json['email'] ?? '',
      phone: json['phone'],
      role: json['role'] ?? 'tenant',
      avatarUrl: json['avatar_url'],
      languagePreference: json['language_preference'] ?? 'id',
      permissions: List<String>.from(json['permissions'] ?? []),
      isActive: json['is_active'] ?? true,
      isSuspended: json['is_suspended'] ?? false,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'full_name': fullName,
        'email': email,
        'phone': phone,
        'role': role,
        'avatar_url': avatarUrl,
        'language_preference': languagePreference,
        'permissions': permissions,
        'is_active': isActive,
        'is_suspended': isSuspended,
      };
}
