import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/error_widget.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/photo_gallery_widget.dart';

class RoomDetailPage extends StatefulWidget {
  final String propertyId;
  final String roomId;
  const RoomDetailPage(
      {super.key, required this.propertyId, required this.roomId});

  @override
  State<RoomDetailPage> createState() => _RoomDetailPageState();
}

class _RoomDetailPageState extends State<RoomDetailPage> {
  Map<String, dynamic>? _room;
  List<dynamic> _photos = [];
  bool _loading = true;
  String? _error;

  static const _schemeLabels = {
    'daily': 'Hari',
    'weekly': 'Minggu',
    'monthly': 'Bulan',
    'yearly': 'Tahun',
  };

  static const _statusColors = {
    'available': (AppColors.success, AppColors.successBg, 'Tersedia'),
    'occupied': (AppColors.info, AppColors.infoBg, 'Terisi'),
    'full': (AppColors.danger, AppColors.dangerBg, 'Penuh'),
    'maintenance': (AppColors.warning, AppColors.warningBg, 'Maintenance'),
  };

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final base = '${ApiConstants.rooms(widget.propertyId)}/${widget.roomId}';
      final res = await Future.wait([
        ApiClient.dio.get(base),
        ApiClient.dio.get('$base/photos'),
      ]);
      setState(() {
        _room = res[0].data['data'];
        _photos = List<dynamic>.from(res[1].data['data'] ?? []);
        _loading = false;
      });
    } catch (_) {
      setState(() {
        _error = 'Gagal memuat data kamar.';
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.chevron_left, color: AppColors.textPrimary),
          onPressed: () => context.pop(),
        ),
        title: Text(
            _room != null ? 'Kamar ${_room!['room_number']}' : 'Detail Kamar',
            style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: AppColors.textPrimary)),
        actions: [
          if (_room != null)
            IconButton(
              icon:
                  const Icon(Icons.edit_outlined, color: AppColors.textPrimary),
              onPressed: () => context
                  .push(
                      '/home/properties/${widget.propertyId}/rooms/${widget.roomId}/edit')
                  .then((_) => _load()),
            ),
        ],
      ),
      body: _loading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.primary))
          : _error != null
              ? AppErrorWidget(message: _error!, onRetry: _load)
              : RefreshIndicator(
                  onRefresh: _load,
                  child: SingleChildScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          padding: const EdgeInsets.all(20),
                          decoration: BoxDecoration(
                            color: AppColors.textInverse,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(color: AppColors.border),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment:
                                    MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    'Kamar ${_room!['room_number']}',
                                    style: const TextStyle(
                                      fontSize: 22,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.textPrimary,
                                    ),
                                  ),
                                  _statusChip(_room!['status'] ?? 'available'),
                                ],
                              ),
                              if (_room!['floor'] != null) ...[
                                const SizedBox(height: 4),
                                Text(
                                  'Lantai ${_room!['floor']}',
                                  style: const TextStyle(
                                    fontSize: 13,
                                    color: AppColors.textMuted,
                                  ),
                                ),
                              ],
                              const SizedBox(height: 16),
                              Row(
                                children: [
                                  Text(
                                    CurrencyFormatter.format(
                                        _room!['price'] ?? 0),
                                    style: const TextStyle(
                                      fontSize: 26,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.textPrimary,
                                    ),
                                  ),
                                  Text(
                                    ' / ${_schemeLabels[_room!['payment_scheme']] ?? _room!['payment_scheme']}',
                                    style: const TextStyle(
                                      fontSize: 12,
                                      color: AppColors.textMuted,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 16),
                              _infoRow('Kapasitas',
                                  '${_room!['current_occupants'] ?? 0} / ${_room!['capacity'] ?? 1} penghuni'),
                              _infoRow(
                                  'Tipe',
                                  _room!['is_sharing'] == true
                                      ? 'Sharing'
                                      : 'Non-Sharing'),
                            ],
                          ),
                        ),
                        const SizedBox(height: 20),

                        // ── Foto Kamar ─────────────────────────────────────
                        PhotoGalleryWidget(
                          photos: _photos,
                          uploadUrl:
                              '${ApiConstants.rooms(widget.propertyId)}/${widget.roomId}/photos',
                          deleteUrl: (photoId) =>
                              '${ApiConstants.rooms(widget.propertyId)}/${widget.roomId}/photos/$photoId',
                          maxPhotos: 5,
                          onChanged: _load,
                        ),
                        const SizedBox(height: 20),

                        if (_room!['status'] == 'available' ||
                            (_room!['is_sharing'] == true &&
                                _room!['status'] == 'occupied' &&
                                (_room!['current_occupants'] ?? 0) <
                                    (_room!['capacity'] ?? 1)))
                          CustomButton(
                            label: '+ Check-in Penghuni',
                            onPressed: () => context
                                .push(
                                    '/home/tenants/checkin?room_id=${widget.roomId}&property_id=${widget.propertyId}')
                                .then((_) => _load()),
                          ),
                      ],
                    ),
                  ),
                ),
    );
  }

  Widget _statusChip(String status) {
    final entry = _statusColors[status] ??
        (AppColors.textSecondary, AppColors.surface, 'Unknown');
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
          color: entry.$2, borderRadius: BorderRadius.circular(999)),
      child: Text(entry.$3,
          style: TextStyle(
              fontSize: 12, fontWeight: FontWeight.w600, color: entry.$1)),
    );
  }

  Widget _infoRow(String label, String value) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Row(children: [
          SizedBox(
              width: 100,
              child: Text(label,
                  style: const TextStyle(
                      fontSize: 13, color: AppColors.textMuted))),
          Text(value,
              style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w500,
                  color: AppColors.textPrimary)),
        ]),
      );
}
