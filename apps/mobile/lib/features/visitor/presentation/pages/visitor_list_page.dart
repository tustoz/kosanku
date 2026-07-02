import 'package:flutter/material.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../shared/widgets/loading_overlay.dart';

class VisitorListPage extends StatefulWidget {
  const VisitorListPage({super.key});

  @override
  State<VisitorListPage> createState() => _VisitorListPageState();
}

class _VisitorListPageState extends State<VisitorListPage> {
  List<dynamic> _visitors = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadVisitors();
  }

  Future<void> _loadVisitors() async {
    try {
      final res = await ApiClient.dio.get(ApiConstants.visitors, queryParameters: {'limit': 50, 'sort': 'check_in_time', 'order': 'desc'});
      setState(() { _visitors = res.data['data']; _loading = false; });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Log Tamu'),
        actions: [IconButton(icon: const Icon(Icons.add), onPressed: () {})],
      ),
      body: _loading
          ? const LoadingOverlay()
          : _visitors.isEmpty
              ? const EmptyState(icon: Icons.person_search_outlined, title: 'Tidak ada tamu hari ini', description: 'Catat tamu yang masuk menggunakan tombol + di atas.')
              : RefreshIndicator(
                  onRefresh: _loadVisitors,
                  color: AppColors.primary,
                  child: ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: _visitors.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (context, i) {
                      final v = _visitors[i];
                      final checkOut = v['check_out_time'];
                      return ListTile(
                        tileColor: AppColors.surface,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12), side: const BorderSide(color: AppColors.border)),
                        leading: Container(
                          height: 40, width: 40,
                          decoration: BoxDecoration(color: checkOut == null ? AppColors.primaryLight : AppColors.successBg, shape: BoxShape.circle),
                          child: Icon(checkOut == null ? Icons.person_pin_circle_outlined : Icons.check_circle_outline, color: checkOut == null ? AppColors.primary : AppColors.success, size: 20),
                        ),
                        title: Text(v['visitor_name'] ?? '', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
                        subtitle: Text(v['purpose'] ?? 'Kunjungan', style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
                        trailing: checkOut == null
                            ? TextButton(
                                onPressed: () async {
                                  await ApiClient.dio.patch('${ApiConstants.visitors}/${v['_id']}/checkout');
                                  _loadVisitors();
                                },
                                child: const Text('Catat Keluar'),
                              )
                            : const Icon(Icons.check_circle_rounded, color: AppColors.success, size: 20),
                      );
                    },
                  ),
                ),
    );
  }
}
