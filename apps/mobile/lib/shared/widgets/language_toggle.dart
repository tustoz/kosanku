import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';

class LanguageToggle extends StatelessWidget {
  final String current;
  final void Function(String) onChanged;

  const LanguageToggle({super.key, required this.current, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: ['id', 'en'].map((lang) {
        final isActive = current == lang;
        return GestureDetector(
          onTap: () => onChanged(lang),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: isActive ? AppColors.primary : Colors.transparent,
              borderRadius: BorderRadius.circular(999),
              border: Border.all(color: isActive ? AppColors.primary : AppColors.border),
            ),
            child: Text(
              lang.toUpperCase(),
              style: TextStyle(
                fontSize: 12, fontWeight: FontWeight.w600,
                color: isActive ? Colors.white : AppColors.textMuted,
              ),
            ),
          ),
        );
      }).toList(),
    );
  }
}
