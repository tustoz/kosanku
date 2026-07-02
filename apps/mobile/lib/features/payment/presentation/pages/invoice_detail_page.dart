import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/storage/secure_storage.dart';
import '../../../../core/utils/date_helper.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/status_badge.dart';
import '../../../../shared/widgets/error_widget.dart';
import '../../../../shared/widgets/custom_button.dart';

class InvoiceDetailPage extends StatefulWidget {
  final String invoiceId;
  const InvoiceDetailPage({super.key, required this.invoiceId});

  @override
  State<InvoiceDetailPage> createState() => _InvoiceDetailPageState();
}

class _InvoiceDetailPageState extends State<InvoiceDetailPage> {
  Map<String, dynamic>? _invoice;
  String _userRole = '';
  bool _loading = true;
  bool _confirming = false;
  String? _error;

  @override
  void initState() { super.initState(); _load(); }

  Future<void> _load() async {
    try {
      final results = await Future.wait([
        ApiClient.dio.get('/invoices/${widget.invoiceId}'),
        SecureStorage.getUser(),
      ]);
      setState(() {
        _invoice = (results[0] as dynamic).data['data'];
        _userRole = ((results[1] as Map<String, dynamic>?)?['role'] ?? '').toString();
        _loading = false;
      });
    } catch (_) {
      setState(() { _error = 'Gagal memuat invoice.'; _loading = false; });
    }
  }

  Future<void> _showManualConfirmDialog() async {
    String method = 'cash';
    final notesCtrl = TextEditingController();

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialog) => AlertDialog(
          backgroundColor: Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          title: const Text('Konfirmasi Pembayaran',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(CurrencyFormatter.format(_invoice?['amount'] ?? 0),
                  style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
              const SizedBox(height: 16),
              const Text('Metode Pembayaran',
                  style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
              const SizedBox(height: 8),
              Row(children: [
                for (final m in [('cash', 'Tunai'), ('transfer', 'Transfer')])
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: GestureDetector(
                        onTap: () => setDialog(() => method = m.$1),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          decoration: BoxDecoration(
                            color: method == m.$1 ? AppColors.primaryLight : AppColors.background,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(
                              color: method == m.$1 ? AppColors.primary : AppColors.border,
                              width: method == m.$1 ? 1.5 : 1,
                            ),
                          ),
                          child: Text(m.$2,
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w600,
                              color: method == m.$1 ? AppColors.primary : AppColors.textSecondary,
                            )),
                        ),
                      ),
                    ),
                  ),
              ]),
              const SizedBox(height: 8),
              TextField(
                controller: notesCtrl,
                maxLines: 2,
                decoration: InputDecoration(
                  hintText: 'Catatan (opsional)',
                  hintStyle: const TextStyle(fontSize: 13, color: AppColors.textMuted),
                  filled: true,
                  fillColor: AppColors.background,
                  contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(8),
                      borderSide: const BorderSide(color: AppColors.border)),
                  enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(8),
                      borderSide: const BorderSide(color: AppColors.border)),
                ),
              ),
            ],
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx, false),
                child: const Text('Batal', style: TextStyle(color: AppColors.textMuted))),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: AppColors.primary),
              onPressed: () => Navigator.pop(ctx, true),
              child: const Text('Konfirmasi'),
            ),
          ],
        ),
      ),
    );

    if (confirmed != true || !mounted) return;
    setState(() => _confirming = true);
    try {
      await ApiClient.dio.post(ApiConstants.manualConfirm, data: {
        'invoice_id': widget.invoiceId,
        'method': method,
        'notes': notesCtrl.text.trim().isEmpty ? null : notesCtrl.text.trim(),
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Pembayaran berhasil dikonfirmasi.')),
        );
        _load();
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Gagal mengkonfirmasi pembayaran.')),
        );
      }
    } finally {
      if (mounted) setState(() => _confirming = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background, elevation: 0,
        leading: IconButton(icon: const Icon(Icons.chevron_left, color: AppColors.textPrimary), onPressed: () => context.pop()),
        title: const Text('Detail Invoice', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : _error != null
              ? AppErrorWidget(message: _error!, onRetry: _load)
              : SingleChildScrollView(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: AppColors.surface, borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border)),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(_invoice!['invoice_number'] ?? '',
                                  style: const TextStyle(fontFamily: 'JetBrainsMono', fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.textSecondary)),
                                _statusBadge(_invoice!['status'] ?? ''),
                              ],
                            ),
                            const SizedBox(height: 16),
                            Text(CurrencyFormatter.format(_invoice!['amount'] ?? 0),
                              style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
                            const SizedBox(height: 4),
                            Text('Jatuh tempo: ${DateHelper.formatDate(_invoice!['due_date'] != null ? DateTime.parse(_invoice!['due_date']) : null)}',
                              style: const TextStyle(fontSize: 13, color: AppColors.textMuted)),
                            const SizedBox(height: 16),
                            _row('Periode', '${DateHelper.formatDateShort(_invoice!['period_start'] != null ? DateTime.parse(_invoice!['period_start']) : null)} - ${DateHelper.formatDateShort(_invoice!['period_end'] != null ? DateTime.parse(_invoice!['period_end']) : null)}'),
                            _row('Dibayar', _invoice!['paid_at'] != null ? DateHelper.formatDate(DateTime.parse(_invoice!['paid_at'])) : '-'),
                            _row('Metode', _invoice!['payment_method'] ?? '-'),
                          ],
                        ),
                      ),
                      const SizedBox(height: 20),
                      if (_invoice!['status'] == 'sent' || _invoice!['status'] == 'overdue') ...[
                        if (_userRole == 'tenant')
                          CustomButton(
                            label: 'Bayar via QRIS',
                            onPressed: () => context.push('/home/invoices/${widget.invoiceId}/pay').then((_) => _load()),
                          )
                        else
                          CustomButton(
                            label: 'Konfirmasi Pembayaran Manual',
                            onPressed: _confirming ? null : _showManualConfirmDialog,
                            loading: _confirming,
                          ),
                      ],
                    ],
                  ),
                ),
    );
  }

  Widget _row(String label, String value) => Padding(
    padding: const EdgeInsets.only(bottom: 6),
    child: Row(
      children: [
        SizedBox(width: 100, child: Text(label, style: const TextStyle(fontSize: 13, color: AppColors.textMuted))),
        Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: AppColors.textPrimary)),
      ],
    ),
  );

  StatusBadge _statusBadge(String status) {
    switch (status) {
      case 'paid': return StatusBadge.success('Lunas');
      case 'sent': return StatusBadge.info('Terkirim');
      case 'overdue': return StatusBadge.warning('Terlambat');
      case 'cancelled': return StatusBadge.neutral('Dibatalkan');
      default: return StatusBadge.neutral(status);
    }
  }
}
