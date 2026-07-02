import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/storage/secure_storage.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/loading_overlay.dart';
import '../../../../shared/widgets/status_badge.dart';

class InvoiceListPage extends StatefulWidget {
  const InvoiceListPage({super.key});

  @override
  State<InvoiceListPage> createState() => _InvoiceListPageState();
}

class _InvoiceListPageState extends State<InvoiceListPage> {
  List<dynamic> _invoices = [];
  String _userRole = '';
  bool _loading = true;
  String? _status;
  final Set<String> _sendingWa = {};

  @override
  void initState() {
    super.initState();
    _init();
  }

  Future<void> _init() async {
    final user = await SecureStorage.getUser();
    if (mounted) setState(() => _userRole = (user?['role'] ?? '').toString());
    _loadInvoices();
  }

  Future<void> _loadInvoices() async {
    setState(() => _loading = true);
    try {
      final params = <String, dynamic>{'limit': 50};
      if (_status != null) params['status'] = _status;
      final res = await ApiClient.dio
          .get(ApiConstants.invoices, queryParameters: params);
      setState(() {
        _invoices = res.data['data'];
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  Future<void> _sendWa(String invoiceId) async {
    setState(() => _sendingWa.add(invoiceId));
    try {
      await ApiClient.dio.post(ApiConstants.invoiceSendWa(invoiceId));
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text(
                  'Detail tagihan berhasil dikirim ke WhatsApp penghuni.')),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text('Gagal mengirim WhatsApp. Cek nomor HP penghuni.')),
        );
      }
    } finally {
      if (mounted) setState(() => _sendingWa.remove(invoiceId));
    }
  }

  StatusBadge _statusBadge(String status) {
    switch (status) {
      case 'paid':
        return StatusBadge.success('Lunas');
      case 'sent':
        return StatusBadge.info('Terkirim');
      case 'overdue':
        return StatusBadge.warning('Terlambat');
      case 'cancelled':
        return StatusBadge.neutral('Dibatalkan');
      default:
        return StatusBadge.neutral(status);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        elevation: 0,
        automaticallyImplyLeading: false,
        leadingWidth: context.canPop() ? 40 : 0,
        titleSpacing: context.canPop() ? 0 : 16,
        leading: context.canPop()
            ? IconButton(
                icon: const Icon(
                  Icons.chevron_left,
                  color: AppColors.textPrimary,
                ),
                onPressed: () => context.pop(),
              )
            : null,
        title: const Text(
          'Tagihan',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w600,
            color: AppColors.textPrimary,
          ),
        ),
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [null, 'sent', 'overdue', 'paid'].map((s) {
                  final isActive = _status == s;
                  final labels = {
                    null: 'Semua',
                    'sent': 'Belum Bayar',
                    'overdue': 'Terlambat',
                    'paid': 'Lunas'
                  };
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: FilterChip(
                      label: Text(labels[s]!),
                      selected: isActive,
                      onSelected: (_) {
                        setState(() => _status = s);
                        _loadInvoices();
                      },
                      selectedColor: AppColors.primaryLight,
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
                : _invoices.isEmpty
                    ? const EmptyState(
                        icon: Icons.receipt_outlined,
                        title: 'Belum ada tagihan',
                        description: 'Riwayat pembayaran akan muncul di sini.')
                    : RefreshIndicator(
                        onRefresh: _loadInvoices,
                        color: AppColors.primary,
                        child: ListView.separated(
                          padding: const EdgeInsets.all(16),
                          itemCount: _invoices.length,
                          separatorBuilder: (_, __) =>
                              const SizedBox(height: 12),
                          itemBuilder: (context, i) {
                            final inv = _invoices[i] as Map<String, dynamic>;
                            final invoiceId = (inv['_id'] ?? '').toString();
                            final status =
                                (inv['status'] ?? 'draft').toString();
                            return Container(
                              decoration: BoxDecoration(
                                color: AppColors.textInverse,
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(
                                    color:
                                        status == 'sent' || status == 'overdue'
                                            ? AppColors.primary
                                                .withValues(alpha: 0.5)
                                            : AppColors.border,
                                    width:
                                        status == 'sent' || status == 'overdue'
                                            ? 1.5
                                            : 1),
                              ),
                              padding: const EdgeInsets.all(16),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Expanded(
                                        child: Text(
                                          inv['invoice_number'] ?? '',
                                          style: const TextStyle(
                                            fontSize: 12,
                                            fontFamily: 'JetBrainsMono',
                                            color: AppColors.textSecondary,
                                          ),
                                        ),
                                      ),
                                      _statusBadge(status),
                                    ],
                                  ),
                                  const SizedBox(height: 8),
                                  Text(
                                    CurrencyFormatter.format(
                                        inv['amount'] ?? 0),
                                    style: const TextStyle(
                                      fontSize: 18,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.textPrimary,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    'Penghuni: ${inv['tenant_id']?['full_name'] ?? '-'}',
                                    style: const TextStyle(
                                      fontSize: 12,
                                      color: AppColors.textSecondary,
                                    ),
                                  ),
                                  if (status == 'sent' ||
                                      status == 'overdue') ...[
                                    const SizedBox(height: 12),
                                    Row(children: [
                                      Expanded(
                                        child: ElevatedButton(
                                          style: ElevatedButton.styleFrom(
                                            textStyle: const TextStyle(
                                              fontSize: 12,
                                              fontWeight: FontWeight.w600,
                                            ),
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 12,
                                              vertical: 4,
                                            ),
                                            minimumSize: const Size(0, 40),
                                            tapTargetSize: MaterialTapTargetSize
                                                .shrinkWrap,
                                            backgroundColor: AppColors.primary,
                                            foregroundColor: Colors.white,
                                            elevation: 0,
                                            shape: RoundedRectangleBorder(
                                              borderRadius:
                                                  BorderRadius.circular(10),
                                            ),
                                          ),
                                          onPressed: () => context
                                              .push('/home/invoices/$invoiceId')
                                              .then((_) => _loadInvoices()),
                                          child: Text(
                                            _userRole == 'tenant'
                                                ? 'Bayar Sekarang'
                                                : 'Konfirmasi Bayar',
                                          ),
                                        ),
                                      ),
                                      if (_userRole != 'tenant') ...[
                                        const SizedBox(width: 8),
                                        OutlinedButton.icon(
                                          style: OutlinedButton.styleFrom(
                                            foregroundColor:
                                                AppColors.textPrimary,
                                            side: const BorderSide(
                                              color: AppColors.border,
                                            ),
                                            shape: RoundedRectangleBorder(
                                              borderRadius:
                                                  BorderRadius.circular(10),
                                            ),
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 12,
                                              vertical: 8,
                                            ),
                                            minimumSize: const Size(0, 40),
                                            tapTargetSize: MaterialTapTargetSize
                                                .shrinkWrap,
                                          ),
                                          icon: _sendingWa.contains(invoiceId)
                                              ? const SizedBox(
                                                  width: 16,
                                                  height: 16,
                                                  child:
                                                      CircularProgressIndicator(
                                                    strokeWidth: 2,
                                                    color: AppColors.primary,
                                                  ),
                                                )
                                              : const Icon(
                                                  Icons.message_rounded,
                                                  size: 18,
                                                  color: Color(0xFF25D366),
                                                ),
                                          label: Text(
                                            _sendingWa.contains(invoiceId)
                                                ? 'Mengirim...'
                                                : 'Kirim tagihan via WA',
                                            style: const TextStyle(
                                              fontSize: 12,
                                              fontWeight: FontWeight.w600,
                                            ),
                                          ),
                                          onPressed:
                                              _sendingWa.contains(invoiceId)
                                                  ? null
                                                  : () => _sendWa(invoiceId),
                                        ),
                                      ],
                                    ]),
                                  ],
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
