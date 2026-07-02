import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../../core/constants/app_colors.dart';
import '../../../../../core/utils/currency_formatter.dart';
import '../../../../../core/utils/date_helper.dart';
import '../../../../../shared/widgets/status_badge.dart';

class InvoiceCardWidget extends StatelessWidget {
  final Map<String, dynamic> invoice;

  const InvoiceCardWidget({super.key, required this.invoice});

  StatusBadge _statusBadge(String status) {
    switch (status) {
      case 'paid':      return StatusBadge.success('Lunas');
      case 'sent':      return StatusBadge.info('Terkirim');
      case 'overdue':   return StatusBadge.warning('Terlambat');
      case 'cancelled': return StatusBadge.neutral('Dibatalkan');
      default:          return StatusBadge.neutral(status);
    }
  }

  @override
  Widget build(BuildContext context) {
    final status = invoice['status'] as String? ?? '';
    final amount = invoice['amount'] as num? ?? 0;
    final dueDate = invoice['due_date'] != null ? DateTime.tryParse(invoice['due_date'] as String) : null;

    return GestureDetector(
      onTap: () => context.push('/home/invoices/${invoice['_id']}'),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: status == 'overdue' ? AppColors.danger.withValues(alpha: 0.3) : AppColors.border,
          ),
        ),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    invoice['invoice_number'] as String? ?? '',
                    style: const TextStyle(fontFamily: 'JetBrainsMono', fontSize: 12, color: AppColors.textSecondary),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    CurrencyFormatter.format(amount),
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.textPrimary),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'Jatuh tempo: ${DateHelper.formatDate(dueDate)}',
                    style: TextStyle(
                      fontSize: 12,
                      color: status == 'overdue' ? AppColors.danger : AppColors.textMuted,
                    ),
                  ),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                _statusBadge(status),
                if (status == 'sent' || status == 'overdue') ...[
                  const SizedBox(height: 8),
                  const Icon(Icons.chevron_right, size: 16, color: AppColors.textMuted),
                ],
              ],
            ),
          ],
        ),
      ),
    );
  }
}
