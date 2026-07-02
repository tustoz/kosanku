import 'package:flutter/material.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../shared/widgets/loading_overlay.dart';

class TenantListPage extends StatefulWidget {
  const TenantListPage({super.key});

  @override
  State<TenantListPage> createState() => _TenantListPageState();
}

class _TenantListPageState extends State<TenantListPage> {
  List<dynamic> _tenants = [];
  bool _loading = true;
  String _status = 'active';

  @override
  void initState() {
    super.initState();
    _loadTenants();
  }

  Future<void> _loadTenants() async {
    setState(() => _loading = true);
    try {
      final res = await ApiClient.dio.get(ApiConstants.tenants,
          queryParameters: {'status': _status, 'limit': 50});
      setState(() {
        _tenants = res.data['data'];
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }


  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text(
          'Penghuni',
          style: TextStyle(
            fontSize: 18,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.person_add_outlined),
            onPressed: () {},
          ),
        ],
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: ['active', 'checked_out', 'blacklisted'].map((s) {
                  final isActive = _status == s;
                  final labels = {
                    'active': 'Aktif',
                    'checked_out': 'Checkout',
                    'blacklisted': 'Blacklist'
                  };
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: FilterChip(
                      label: Text(labels[s]!),
                      selected: isActive,
                      onSelected: (_) {
                        setState(() => _status = s);
                        _loadTenants();
                      },
                      selectedColor: AppColors.textInverse,
                      checkmarkColor: AppColors.primary,
                      labelStyle: TextStyle(
                          color: isActive
                              ? AppColors.primary
                              : AppColors.textSecondary,
                          fontWeight: FontWeight.w600,
                          fontSize: 13),
                      backgroundColor: AppColors.textInverse,
                      side: BorderSide(
                          color:
                              isActive ? AppColors.primary : AppColors.border),
                    ),
                  );
                }).toList(),
              ),
            ),
          ),
          Expanded(
            child: _loading
                ? const LoadingOverlay()
                : _tenants.isEmpty
                    ? EmptyState(
                        icon: Icons.people_outline_rounded,
                        title: 'Belum ada penghuni',
                        description: 'Check-in penghuni baru untuk memulai.',
                        onAction: () {},
                        actionLabel: 'Check-in Penghuni',
                      )
                    : RefreshIndicator(
                        onRefresh: _loadTenants,
                        color: AppColors.primary,
                        child: ListView.separated(
                          padding: const EdgeInsets.all(16),
                          itemCount: _tenants.length,
                          separatorBuilder: (_, __) =>
                              const SizedBox(height: 12),
                          itemBuilder: (context, i) {
                            final t = _tenants[i];
                            return Container(
                              decoration: BoxDecoration(
                                  color: AppColors.textInverse,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(color: AppColors.border)),
                              padding: const EdgeInsets.all(16),
                              child: Row(
                                children: [
                                  Container(
                                    height: 48,
                                    width: 48,
                                    decoration: const BoxDecoration(
                                      color: AppColors.primaryLight,
                                      shape: BoxShape.circle,
                                    ),
                                    child: Center(
                                      child: Text(
                                        t['full_name']?[0] ?? '?',
                                        style: const TextStyle(
                                          fontSize: 18,
                                          fontWeight: FontWeight.w600,
                                          color: AppColors.primary,
                                        ),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(t['full_name'] ?? '',
                                            style: const TextStyle(
                                                fontSize: 15,
                                                fontWeight: FontWeight.w600,
                                                color: AppColors.textPrimary)),
                                        Text(t['phone'] ?? '',
                                            style: const TextStyle(
                                                fontSize: 13,
                                                color: AppColors.textMuted)),
                                        if (t['room_id'] != null)
                                          Row(
                                            children: [
                                              Text(
                                                'Kamar ${t['room_id']['room_number'] ?? '-'}',
                                                style: const TextStyle(
                                                  fontSize: 12,
                                                  color:
                                                      AppColors.textSecondary,
                                                ),
                                              ),
                                            ],
                                          ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            );
                          },
                        ),
                      ),
          ),
        ],
      ),
    );
  }
}
