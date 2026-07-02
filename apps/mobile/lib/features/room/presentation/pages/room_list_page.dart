import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/empty_state_widget.dart';
import '../../../../shared/widgets/error_widget.dart';
import '../../../../shared/widgets/custom_button.dart';

class RoomListPage extends StatefulWidget {
  final String propertyId;
  const RoomListPage({super.key, required this.propertyId});

  @override
  State<RoomListPage> createState() => _RoomListPageState();
}

class _RoomListPageState extends State<RoomListPage> {
  List<dynamic> _rooms = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await ApiClient.dio.get(ApiConstants.rooms(widget.propertyId));
      setState(() { _rooms = res.data['data'] ?? []; _loading = false; });
    } catch (e) {
      setState(() { _error = 'Gagal memuat kamar.'; _loading = false; });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background, elevation: 0,
        leading: IconButton(icon: const Icon(Icons.chevron_left, color: AppColors.textPrimary), onPressed: () => context.pop()),
        title: const Text('Daftar Kamar', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
        actions: [
          IconButton(
            icon: const Icon(Icons.add, color: AppColors.primary),
            onPressed: () => context.push('/home/properties/${widget.propertyId}/rooms/new').then((_) => _load()),
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : _error != null
              ? AppErrorWidget(message: _error!, onRetry: _load)
              : _rooms.isEmpty
                  ? EmptyStateWidget(
                      icon: Icons.door_back_door_outlined,
                      title: 'Belum ada kamar',
                      description: 'Tambahkan kamar pertama untuk properti ini.',
                      action: CustomButton(label: '+ Tambah Kamar', onPressed: () =>
                        context.push('/home/properties/${widget.propertyId}/rooms/new').then((_) => _load())),
                    )
                  : RefreshIndicator(
                      onRefresh: _load,
                      child: ListView.separated(
                        padding: const EdgeInsets.all(16),
                        itemCount: _rooms.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 10),
                        itemBuilder: (_, i) {
                          final room = _rooms[i];
                          return GestureDetector(
                            onTap: () => context.push('/home/properties/${widget.propertyId}/rooms/${room['_id']}').then((_) => _load()),
                            child: Container(
                              padding: const EdgeInsets.all(16),
                              decoration: BoxDecoration(
                                color: AppColors.surface, borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: AppColors.border)),
                              child: Row(
                                children: [
                                  Container(
                                    width: 48, height: 48,
                                    decoration: BoxDecoration(color: AppColors.primaryLight, borderRadius: BorderRadius.circular(8)),
                                    child: const Icon(Icons.door_back_door_outlined, color: AppColors.primary, size: 20),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text('Kamar ${room['room_number']}',
                                          style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
                                        Text('${room['current_occupants'] ?? 0}/${room['capacity'] ?? 1} penghuni',
                                          style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
                                      ],
                                    ),
                                  ),
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.end,
                                    children: [
                                      Text(CurrencyFormatter.format(room['price'] ?? 0),
                                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
                                      const SizedBox(height: 4),
                                      _roomStatusBadge(room['status'] ?? 'available'),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          );
                        },
                      ),
                    ),
    );
  }

  Widget _roomStatusBadge(String status) {
    const labels = {
      'available': 'Tersedia',
      'occupied': 'Terisi',
      'full': 'Penuh',
      'maintenance': 'Maintenance',
    };
    final label = labels[status] ?? status;
    switch (status) {
      case 'available':  return _badge(label, AppColors.success, AppColors.successBg);
      case 'occupied':   return _badge(label, AppColors.info, AppColors.infoBg);
      case 'full':       return _badge(label, AppColors.danger, AppColors.dangerBg);
      case 'maintenance':return _badge(label, AppColors.warning, AppColors.warningBg);
      default:           return _badge(label, AppColors.textSecondary, AppColors.surface);
    }
  }

  Widget _badge(String label, Color color, Color bg) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(999)),
      child: Text(label, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: color)),
    );
  }
}
