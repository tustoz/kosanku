import 'package:flutter/material.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/loading_overlay.dart';

class ExpenseListPage extends StatefulWidget {
  const ExpenseListPage({super.key});

  @override
  State<ExpenseListPage> createState() => _ExpenseListPageState();
}

class _ExpenseListPageState extends State<ExpenseListPage> {
  List<dynamic> _expenses = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadExpenses();
  }

  Future<void> _loadExpenses() async {
    setState(() => _loading = true);
    try {
      final res = await ApiClient.dio.get(ApiConstants.expenses, queryParameters: {'limit': 50, 'sort': 'expense_date', 'order': 'desc'});
      setState(() { _expenses = res.data['data']; _loading = false; });
    } catch (_) {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Pengeluaran'),
        actions: [IconButton(icon: const Icon(Icons.add), onPressed: () {})],
      ),
      body: _loading
          ? const LoadingOverlay()
          : _expenses.isEmpty
              ? EmptyState(icon: Icons.receipt_long_outlined, title: 'Belum ada pengeluaran', description: 'Catat pengeluaran operasional kost Anda.', onAction: () {}, actionLabel: 'Tambah Pengeluaran')
              : RefreshIndicator(
                  onRefresh: _loadExpenses,
                  color: AppColors.primary,
                  child: ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: _expenses.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 12),
                    itemBuilder: (context, i) {
                      final e = _expenses[i];
                      return Container(
                        decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.border)),
                        padding: const EdgeInsets.all(16),
                        child: Row(
                          children: [
                            Container(
                              height: 44, width: 44,
                              decoration: BoxDecoration(color: AppColors.dangerBg, borderRadius: BorderRadius.circular(10)),
                              child: const Icon(Icons.trending_down_rounded, color: AppColors.danger, size: 20),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(e['description'] ?? '', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w500, color: AppColors.textPrimary)),
                                  Text(e['category_id']?['name'] ?? '-', style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
                                ],
                              ),
                            ),
                            Text(CurrencyFormatter.format(e['amount'] ?? 0), style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.danger)),
                          ],
                        ),
                      );
                    },
                  ),
                ),
    );
  }
}
