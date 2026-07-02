import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/date_helper.dart';
import '../../../../shared/widgets/status_badge.dart';
import '../../../../shared/widgets/error_widget.dart';
import '../../../../shared/widgets/custom_button.dart';

class TenantDetailPage extends StatefulWidget {
  final String tenantId;
  const TenantDetailPage({super.key, required this.tenantId});

  @override
  State<TenantDetailPage> createState() => _TenantDetailPageState();
}

class _TenantDetailPageState extends State<TenantDetailPage> {
  Map<String, dynamic>? _tenant;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await ApiClient.dio.get(ApiConstants.tenantById(widget.tenantId));
      setState(() { _tenant = res.data['data']; _loading = false; });
    } catch (e) {
      setState(() { _error = 'Gagal memuat data penghuni.'; _loading = false; });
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
        title: const Text('Detail Penghuni',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
        actions: [
          if (_tenant != null && _tenant!['status'] == 'active')
            TextButton(
              onPressed: () => context.push('/home/tenants/${widget.tenantId}/checkout').then((_) => _load()),
              child: const Text('Check-Out', style: TextStyle(color: AppColors.danger, fontWeight: FontWeight.w600)),
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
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
                        _infoCard('Identitas', [
                          _row('Nama', _tenant!['full_name']),
                          _row('NIK', _tenant!['nik']),
                          _row('Alamat KTP', _tenant!['address_ktp']),
                          _row('No. HP', _tenant!['phone']),
                          _row('Email', _tenant!['email'] ?? '-'),
                        ]),
                        const SizedBox(height: 12),
                        _infoCard('Kontak Darurat', [
                          _row('Nama', _tenant!['emergency_contact_name']),
                          _row('Hubungan', _tenant!['emergency_contact_relation']),
                          _row('No. HP', _tenant!['emergency_contact_phone']),
                        ]),
                        const SizedBox(height: 12),
                        _infoCard('Sewa', [
                          _rowWidget('Status', _statusBadge(_tenant!['status'] ?? '')),
                          _row('Tanggal Masuk', DateHelper.formatDate(
                              _tenant!['checkin_date'] != null ? DateTime.parse(_tenant!['checkin_date']) : null)),
                          _row('Tanggal Keluar', _tenant!['checkout_date'] != null
                              ? DateHelper.formatDate(DateTime.parse(_tenant!['checkout_date'])) : '-'),
                        ]),
                        const SizedBox(height: 20),
                        CustomButton(
                          label: 'Lihat Invoice',
                          onPressed: () => context.push('/home/invoices?tenant_id=${widget.tenantId}'),
                        ),
                      ],
                    ),
                  ),
                ),
    );
  }

  Widget _infoCard(String title, List<Widget> rows) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface, borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
          const SizedBox(height: 12),
          ...rows,
        ],
      ),
    );
  }

  Widget _row(String label, String? value) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(width: 120, child: Text(label, style: const TextStyle(fontSize: 13, color: AppColors.textMuted))),
        Expanded(child: Text(value ?? '-', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: AppColors.textPrimary))),
      ],
    ),
  );

  Widget _rowWidget(String label, Widget widget) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Row(
      children: [
        SizedBox(width: 120, child: Text(label, style: const TextStyle(fontSize: 13, color: AppColors.textMuted))),
        widget,
      ],
    ),
  );

  StatusBadge _statusBadge(String status) {
    switch (status) {
      case 'active': return StatusBadge.success('Aktif');
      case 'checked_out': return StatusBadge.neutral('Checkout');
      case 'blacklisted': return StatusBadge.danger('Blacklist');
      default: return StatusBadge.neutral(status);
    }
  }
}
