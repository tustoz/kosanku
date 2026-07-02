import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../shared/widgets/loading_overlay.dart';

class NotificationListPage extends StatefulWidget {
  const NotificationListPage({super.key});

  @override
  State<NotificationListPage> createState() => _NotificationListPageState();
}

class _NotificationListPageState extends State<NotificationListPage> {
  List<dynamic> _notifs = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  Future<void> _loadNotifications() async {
    try {
      final res = await ApiClient.dio
          .get(ApiConstants.notifications, queryParameters: {'limit': 30});
      setState(() {
        _notifs = res.data['data'];
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  Future<void> _markAllRead() async {
    await ApiClient.dio.patch('${ApiConstants.notifications}/read-all');
    _loadNotifications();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        elevation: 0,
        leadingWidth: 40,
        titleSpacing: 0,
        leading: IconButton(
          icon: const Icon(Icons.chevron_left, color: AppColors.textPrimary),
          onPressed: () => context.pop(),
        ),
        title: const Text(
          'Notifikasi',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w600,
          ),
        ),
        actions: [
          TextButton(onPressed: _markAllRead, child: const Text('Baca Semua'))
        ],
      ),
      body: _loading
          ? const LoadingOverlay()
          : _notifs.isEmpty
              ? const EmptyState(
                  icon: Icons.notifications_none_outlined,
                  title: 'Semua sudah terbaca',
                  description: 'Tidak ada notifikasi baru saat ini.')
              : RefreshIndicator(
                  onRefresh: _loadNotifications,
                  color: AppColors.primary,
                  child: ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: _notifs.length,
                    separatorBuilder: (_, __) => const Divider(height: 1),
                    itemBuilder: (context, i) {
                      final n = _notifs[i];
                      final isRead = n['is_read'] == true;
                      return ListTile(
                        tileColor: isRead
                            ? null
                            : AppColors.primaryLight.withValues(alpha: 0.5),
                        contentPadding: const EdgeInsets.symmetric(
                            horizontal: 0, vertical: 8),
                        leading: Container(
                          height: 40,
                          width: 40,
                          decoration: const BoxDecoration(
                            color: AppColors.primaryLight,
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(Icons.notifications_outlined,
                              size: 20, color: AppColors.primary),
                        ),
                        title: Text(n['title_id'] ?? '',
                            style: TextStyle(
                                fontSize: 14,
                                fontWeight:
                                    isRead ? FontWeight.w400 : FontWeight.w600,
                                color: AppColors.textPrimary)),
                        subtitle: Text(n['body_id'] ?? '',
                            style: const TextStyle(
                                fontSize: 12, color: AppColors.textMuted),
                            maxLines: 2),
                        onTap: () async {
                          if (!isRead) {
                            await ApiClient.dio.patch(
                                '${ApiConstants.notifications}/${n['_id']}/read');
                            setState(() => n['is_read'] = true);
                          }
                        },
                      );
                    },
                  ),
                ),
    );
  }
}
