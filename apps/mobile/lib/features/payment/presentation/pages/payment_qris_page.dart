import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/error_widget.dart';

class PaymentQrisPage extends StatefulWidget {
  final String invoiceId;
  const PaymentQrisPage({super.key, required this.invoiceId});

  @override
  State<PaymentQrisPage> createState() => _PaymentQrisPageState();
}

class _PaymentQrisPageState extends State<PaymentQrisPage> {
  Map<String, dynamic>? _paymentData;
  Map<String, dynamic>? _invoice;
  bool _loading = true;
  String? _error;

  @override
  void initState() { super.initState(); _initiate(); }

  Future<void> _initiate() async {
    try {
      final invRes = await ApiClient.dio.get('/invoices/${widget.invoiceId}');
      _invoice = invRes.data['data'];

      final res = await ApiClient.dio.post(ApiConstants.qrisInitiate, data: {'invoice_id': widget.invoiceId});
      setState(() { _paymentData = res.data['data']; _loading = false; });
    } catch (e) {
      setState(() { _error = 'Gagal memulai pembayaran. Silakan coba lagi.'; _loading = false; });
    }
  }

  Future<void> _openPaymentPage() async {
    final url = _paymentData?['redirect_url'] as String?;
    if (url == null) return;
    final uri = Uri.parse(url);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background, elevation: 0,
        leading: IconButton(icon: const Icon(Icons.chevron_left, color: AppColors.textPrimary), onPressed: () => context.pop()),
        title: const Text('Pembayaran QRIS', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primary))
          : _error != null
              ? AppErrorWidget(message: _error!, onRetry: _initiate)
              : SingleChildScrollView(
                  padding: const EdgeInsets.all(24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      const SizedBox(height: 16),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(children: [
                          const Icon(Icons.qr_code_2_rounded, size: 64, color: AppColors.primary),
                          const SizedBox(height: 12),
                          const Text('Total Pembayaran',
                            style: TextStyle(fontSize: 13, color: AppColors.textMuted)),
                          const SizedBox(height: 4),
                          Text(CurrencyFormatter.format(_invoice?['amount'] ?? 0),
                            style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
                          const SizedBox(height: 4),
                          Text(_paymentData?['order_id'] ?? '',
                            style: const TextStyle(fontFamily: 'JetBrainsMono', fontSize: 11, color: AppColors.textMuted)),
                        ]),
                      ),
                      const SizedBox(height: 20),
                      Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: AppColors.infoBg,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.info.withValues(alpha: 0.3)),
                        ),
                        child: const Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Icon(Icons.info_outline_rounded, size: 16, color: AppColors.info),
                          SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              'Klik tombol di bawah untuk membuka halaman pembayaran Midtrans. Selesaikan pembayaran melalui QRIS, transfer, atau metode lain yang tersedia.',
                              style: TextStyle(fontSize: 12, color: AppColors.info, height: 1.4),
                            ),
                          ),
                        ]),
                      ),
                      const SizedBox(height: 24),
                      CustomButton(
                        label: 'Bayar Sekarang',
                        onPressed: _openPaymentPage,
                      ),
                      const SizedBox(height: 12),
                      SizedBox(
                        width: double.infinity,
                        child: OutlinedButton(
                          onPressed: () => context.pop(true),
                          style: OutlinedButton.styleFrom(
                            foregroundColor: AppColors.textSecondary,
                            side: const BorderSide(color: AppColors.border),
                            padding: const EdgeInsets.symmetric(vertical: 14),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                          ),
                          child: const Text('Sudah Bayar / Kembali',
                            style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                        ),
                      ),
                    ],
                  ),
                ),
    );
  }
}
