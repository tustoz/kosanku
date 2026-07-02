import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';

class StatusBadge extends StatelessWidget {
  final String label;
  final Color color;
  final Color backgroundColor;

  const StatusBadge({
    super.key,
    required this.label,
    required this.color,
    required this.backgroundColor,
  });

  factory StatusBadge.success(String label) => StatusBadge(
        label: label,
        color: AppColors.success,
        backgroundColor: AppColors.successBg,
      );

  factory StatusBadge.warning(String label) => StatusBadge(
        label: label,
        color: AppColors.warning,
        backgroundColor: AppColors.warningBg,
      );

  factory StatusBadge.danger(String label) => StatusBadge(
        label: label,
        color: AppColors.danger,
        backgroundColor: AppColors.dangerBg,
      );

  factory StatusBadge.info(String label) => StatusBadge(
        label: label,
        color: AppColors.info,
        backgroundColor: AppColors.infoBg,
      );

  factory StatusBadge.neutral(String label) => StatusBadge(
        label: label,
        color: AppColors.textSecondary,
        backgroundColor: AppColors.surface,
      );

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 10,
          fontWeight: FontWeight.w600,
          color: color,
        ),
      ),
    );
  }
}
