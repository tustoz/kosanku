import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../shared/widgets/custom_button.dart';

class CheckoutPage extends StatefulWidget {
  final String tenantId;
  const CheckoutPage({super.key, required this.tenantId});

  @override
  State<CheckoutPage> createState() => _CheckoutPageState();
}

class _CheckoutPageState extends State<CheckoutPage> {
  Map<String, dynamic>? _tenant;
  List<dynamic> _unpaidInvoices = [];
  bool _loading = true;
  bool _saving = false;
  String? _error;
  final _notesCtrl = TextEditingController();
  DateTime _checkoutDate = DateTime.now();

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await Future.wait([
        ApiClient.dio.get(ApiConstants.tenantById(widget.tenantId)),
        ApiClient.dio.get(ApiConstants.invoices, queryParameters: {
          'tenant_id': widget.tenantId,
          'status': 'sent,overdue',
        }),
      ]);
      setState(() {
        _tenant = res[0].data['data'];
        _unpaidInvoices = res[1].data['data'] ?? [];
        _loading = false;
      });
    } catch (_) {
      setState(() { _error = 'Gagal memuat data.'; _loading = false; });
    }
  }

  Future<void> _confirm() async {
    setState(() { _saving = true; _error = null; });
    try {
      await ApiClient.dio.post('${ApiConstants.tenantById(widget.tenantId)}/checkout', data: {
        'checkout_date': _checkoutDate.toIso8601String(),
        'notes': _notesCtrl.text.trim().isEmpty ? null : _notesCtrl.text.trim(),
        'settlement_status': _unpaidInvoices.isEmpty ? 'clear' : 'pending',
      });
      if (mounted) context.pop(true);
    } catch (e) {
      setState(() => _error = 'Gagal proses check-out. Silakan coba lagi.');
    } finally {
      setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background, elevation: 0,
        leading: IconButton(icon: const Icon(Icons.chevron_left, color: AppColors.textPrimary), onPressed: () => context.pop()),
        title: const Text('Check-Out Penghuni', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (_error != null) _errorBanner(_error!),

                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppColors.border)),
                    child: Row(
                      children: [
                        const Icon(Icons.person_outline, size: 32, color: AppColors.primary),
                        const SizedBox(width: 12),
                        Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(_tenant?['full_name'] ?? '', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
                          Text(_tenant?['phone'] ?? '', style: const TextStyle(fontSize: 13, color: AppColors.textMuted)),
                        ]),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),

                  if (_unpaidInvoices.isNotEmpty) ...[
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(color: AppColors.warningBg, borderRadius: BorderRadius.circular(8), border: Border.all(color: AppColors.warning.withValues(alpha: 0.3))),
                      child: Row(children: [
                        const Icon(Icons.warning_amber_rounded, color: AppColors.warning, size: 16),
                        const SizedBox(width: 8),
                        Text('${_unpaidInvoices.length} invoice belum lunas.', style: const TextStyle(fontSize: 13, color: AppColors.warning, fontWeight: FontWeight.w500)),
                      ]),
                    ),
                    const SizedBox(height: 16),
                  ],

                  const Text('Tanggal Keluar', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
                  const SizedBox(height: 6),
                  GestureDetector(
                    onTap: () async {
                      final picked = await showDatePicker(context: context,
                        initialDate: _checkoutDate, firstDate: DateTime(2020), lastDate: DateTime.now().add(const Duration(days: 30)));
                      if (picked != null) setState(() => _checkoutDate = picked);
                    },
                    child: Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(8), border: Border.all(color: AppColors.border)),
                      child: Row(children: [
                        const Icon(Icons.calendar_today_outlined, size: 16, color: AppColors.textMuted),
                        const SizedBox(width: 8),
                        Text('${_checkoutDate.day}/${_checkoutDate.month}/${_checkoutDate.year}',
                          style: const TextStyle(fontSize: 14, color: AppColors.textPrimary)),
                      ]),
                    ),
                  ),
                  const SizedBox(height: 16),

                  const Text('Catatan (opsional)', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
                  const SizedBox(height: 6),
                  TextField(
                    controller: _notesCtrl,
                    maxLines: 3,
                    decoration: InputDecoration(
                      hintText: 'Catatan check-out...',
                      hintStyle: const TextStyle(color: AppColors.textMuted, fontSize: 14),
                      filled: true, fillColor: Colors.white,
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: AppColors.border)),
                      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: const BorderSide(color: AppColors.border)),
                    ),
                  ),
                  const SizedBox(height: 32),
                  CustomButton(label: 'Konfirmasi Check-Out', onPressed: _confirm, loading: _saving),
                ],
              ),
            ),
    );
  }

  Widget _errorBanner(String msg) => Container(
    margin: const EdgeInsets.only(bottom: 16),
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(color: AppColors.dangerBg, borderRadius: BorderRadius.circular(8)),
    child: Text(msg, style: const TextStyle(fontSize: 13, color: AppColors.danger)),
  );
}
