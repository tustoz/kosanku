import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/storage/secure_storage.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/date_helper.dart';
import '../../../../features/auth/domain/entities/user_entity.dart';

class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  UserEntity? _user;
  Map<String, dynamic>? _subscription;

  @override
  void initState() {
    super.initState();
    _loadUser();
    _loadSubscription();
  }

  Future<void> _loadUser() async {
    final userData = await SecureStorage.getUser();
    if (userData != null) setState(() => _user = UserEntity.fromJson(userData));
  }

  Future<void> _loadSubscription() async {
    try {
      final res = await ApiClient.dio.get(ApiConstants.subscriptionMe);
      if (mounted) setState(() => _subscription = res.data['data']);
    } catch (_) {}
  }

  Future<void> _logout() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Logout'),
        content: const Text('Apakah Anda yakin ingin keluar?'),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(ctx, false),
              child: const Text('Batal')),
          TextButton(
              onPressed: () => Navigator.pop(ctx, true),
              child: const Text('Logout',
                  style: TextStyle(color: AppColors.danger))),
        ],
      ),
    );

    if (confirmed == true && mounted) {
      try {
        final refresh = await SecureStorage.getRefreshToken();
        await ApiClient.dio
            .post(ApiConstants.logout, data: {'refresh_token': refresh});
      } catch (_) {}
      await SecureStorage.clearAll();
      if (mounted) context.go('/login');
    }
  }

  Widget _menuItem(String label, IconData icon, VoidCallback onTap,
      {Color? color}) {
    return ListTile(
      onTap: onTap,
      leading: Icon(icon, size: 22, color: color ?? AppColors.textSecondary),
      title: Text(label,
          style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w500,
              color: color ?? AppColors.textPrimary)),
      trailing: const Icon(Icons.chevron_right_rounded,
          size: 20, color: AppColors.textMuted),
    );
  }

  @override
  Widget build(BuildContext context) {
    final u = _user;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text(
          'Profil',
          style: TextStyle(
            fontSize: 18,
            color: AppColors.textPrimary,
          ),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Container(
              decoration: BoxDecoration(
                color: AppColors.textInverse,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: AppColors.border,
                ),
              ),
              padding: const EdgeInsets.all(20),
              child: Row(
                children: [
                  Container(
                    height: 56,
                    width: 56,
                    decoration: const BoxDecoration(
                      color: AppColors.primaryLight,
                      shape: BoxShape.circle,
                    ),
                    child: Center(
                      child: Text(
                        u?.fullName[0] ?? 'U',
                        style: const TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.w600,
                          color: AppColors.primary,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Text(
                              u?.fullName ?? '—',
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: AppColors.textPrimary,
                              ),
                            ),
                            const SizedBox(width: 4),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 8, vertical: 2),
                              decoration: BoxDecoration(
                                  color: AppColors.primaryLight,
                                  borderRadius: BorderRadius.circular(999)),
                              child: Text(
                                u?.role ?? '',
                                style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.primary,
                                ),
                              ),
                            ),
                          ],
                        ),
                        Text(
                          u?.email ?? '',
                          style: const TextStyle(
                            fontSize: 13,
                            color: AppColors.textMuted,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Container(
              decoration: BoxDecoration(
                  color: AppColors.textInverse,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.border)),
              child: Column(
                children: [
                  _menuItem(
                      'Langganan Saya',
                      Icons.card_membership_outlined,
                      () => context
                          .push('/home/subscription')
                          .then((_) => _loadSubscription())),
                  const Divider(height: 1, indent: 16),
                  _menuItem(
                      'Edit Profil',
                      Icons.person_outline_rounded,
                      () => context.push('/home/profile/edit').then((updated) {
                            if (updated == true) _loadUser();
                          })),
                  const Divider(height: 1, indent: 16),
                  _menuItem('Ganti Password', Icons.lock_outline_rounded,
                      () => context.push('/home/profile/password')),
                  const Divider(height: 1, indent: 16),
                  _menuItem('Notifikasi', Icons.notifications_outlined,
                      () => context.push('/home/notifications')),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Container(
              decoration: BoxDecoration(
                  color: AppColors.textInverse,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.border)),
              child: _menuItem('Keluar', Icons.logout_rounded, _logout,
                  color: AppColors.danger),
            ),
            const SizedBox(height: 32),
            const Text('Kosanku v1.0.0',
                style: TextStyle(fontSize: 12, color: AppColors.textMuted)),
          ],
        ),
      ),
    );
  }
}
