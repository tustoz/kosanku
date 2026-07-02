import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/loading_overlay.dart';

class FinancialReportPage extends StatefulWidget {
  const FinancialReportPage({super.key});

  @override
  State<FinancialReportPage> createState() => _FinancialReportPageState();
}

class _FinancialReportPageState extends State<FinancialReportPage> {
  Map<String, dynamic>? _report;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadReport();
  }

  Future<void> _loadReport() async {
    try {
      final now = DateTime.now();
      final start = DateTime(now.year, now.month, 1);
      final res = await ApiClient.dio
          .get(ApiConstants.reportFinancial, queryParameters: {
        'start_date': start.toIso8601String(),
        'end_date': now.toIso8601String(),
      });
      setState(() {
        _report = res.data['data'];
        _loading = false;
      });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  Widget _summaryCard(String label, String value, Color color, IconData icon) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.textInverse,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppColors.border,
        ),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Icon(icon, size: 18, color: color),
            const SizedBox(width: 8),
            Text(
              label,
              style: const TextStyle(
                fontSize: 12,
                color: AppColors.textMuted,
                fontWeight: FontWeight.w600,
              ),
            )
          ]),
          const SizedBox(height: 8),
          Text(
            value,
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w700,
              color: color,
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final r = _report ?? {};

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
          'Laporan Keuangan',
          style: TextStyle(
            fontSize: 18,
            color: AppColors.textPrimary,
          ),
        ),
      ),
      body: _loading
          ? const LoadingOverlay()
          : RefreshIndicator(
              onRefresh: _loadReport,
              color: AppColors.primary,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Bulan Ini',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: _summaryCard(
                            'Pemasukan',
                            CurrencyFormatter.format(r['totalIncome'] ?? 0),
                            AppColors.success,
                            Icons.trending_up_rounded,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: _summaryCard(
                            'Pengeluaran',
                            CurrencyFormatter.format(r['totalExpense'] ?? 0),
                            AppColors.danger,
                            Icons.trending_down_rounded,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    _summaryCard(
                        'Net Income',
                        CurrencyFormatter.format(r['netIncome'] ?? 0),
                        AppColors.primary,
                        Icons.account_balance_wallet_outlined),
                    const SizedBox(height: 24),
                    const Text('Detail Pemasukan',
                        style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textPrimary)),
                    const SizedBox(height: 8),
                    if ((r['payments'] as List? ?? []).isEmpty)
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 16),
                        child: Center(
                            child: Text('Belum ada pemasukan bulan ini.',
                                style: TextStyle(
                                    fontSize: 14, color: AppColors.textMuted))),
                      )
                    else
                      ...((r['payments'] as List?) ?? []).map(
                        (p) => ListTile(
                          dense: true,
                          title: Text(p['method'] ?? '',
                              style: const TextStyle(
                                  fontSize: 14, fontWeight: FontWeight.w500)),
                          trailing: Text(
                              CurrencyFormatter.format(p['amount'] ?? 0),
                              style: const TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.success)),
                        ),
                      ),
                  ],
                ),
              ),
            ),
    );
  }
}
