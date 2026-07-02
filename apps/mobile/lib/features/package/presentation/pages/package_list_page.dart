import 'package:flutter/material.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../shared/widgets/loading_overlay.dart';
import '../../../../shared/widgets/status_badge.dart';

class PackageListPage extends StatefulWidget {
  const PackageListPage({super.key});

  @override
  State<PackageListPage> createState() => _PackageListPageState();
}

class _PackageListPageState extends State<PackageListPage> {
  List<dynamic> _packages = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadPackages();
  }

  Future<void> _loadPackages() async {
    try {
      final res = await ApiClient.dio.get(ApiConstants.packages, queryParameters: {'limit': 50});
      setState(() { _packages = res.data['data']; _loading = false; });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Paket'),
        actions: [IconButton(icon: const Icon(Icons.add), onPressed: () {})],
      ),
      body: _loading
          ? const LoadingOverlay()
          : _packages.isEmpty
              ? const EmptyState(icon: Icons.inbox_outlined, title: 'Tidak ada paket', description: 'Paket yang datang akan tercatat di sini.')
              : RefreshIndicator(
                  onRefresh: _loadPackages,
                  color: AppColors.primary,
                  child: ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: _packages.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (context, i) {
                      final p = _packages[i];
                      final isPicked = p['status'] == 'picked_up';
                      return Container(
                        decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.border)),
                        padding: const EdgeInsets.all(16),
                        child: Row(
                          children: [
                            Container(
                              height: 44, width: 44,
                              decoration: BoxDecoration(color: isPicked ? AppColors.successBg : AppColors.primaryLight, borderRadius: BorderRadius.circular(10)),
                              child: Icon(Icons.inventory_2_outlined, color: isPicked ? AppColors.success : AppColors.primary, size: 20),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(p['tenant_id']?['full_name'] ?? '-', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
                                  Text(p['courier'] ?? 'Kurir tidak diketahui', style: const TextStyle(fontSize: 13, color: AppColors.textMuted)),
                                ],
                              ),
                            ),
                            isPicked ? StatusBadge.success('Diambil') : StatusBadge.info('Tiba'),
                          ],
                        ),
                      );
                    },
                  ),
                ),
    );
  }
}
