import 'package:flutter/material.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/utils/validators.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/custom_text_field.dart';

class LoginForm extends StatefulWidget {
  final void Function(String email, String password) onSubmit;
  final bool loading;
  final String? error;

  const LoginForm({
    super.key,
    required this.onSubmit,
    this.loading = false,
    this.error,
  });

  @override
  State<LoginForm> createState() => _LoginFormState();
}

class _LoginFormState extends State<LoginForm> {
  final _formKey = GlobalKey<FormState>();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool _obscure = true;

  void _submit() {
    if (_formKey.currentState!.validate()) {
      widget.onSubmit(_emailCtrl.text.trim(), _passCtrl.text);
    }
  }

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Form(
      key: _formKey,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (widget.error != null) ...[
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppColors.dangerBg,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: AppColors.danger.withValues(alpha: 0.2)),
              ),
              child: Row(children: [
                const Icon(Icons.warning_amber_rounded, size: 16, color: AppColors.danger),
                const SizedBox(width: 8),
                Expanded(child: Text(widget.error!, style: const TextStyle(fontSize: 13, color: AppColors.danger))),
              ]),
            ),
            const SizedBox(height: 16),
          ],
          CustomTextField(
            label: 'Email',
            hint: 'nama@email.com',
            controller: _emailCtrl,
            keyboardType: TextInputType.emailAddress,
            validator: Validators.email,
          ),
          const SizedBox(height: 12),
          CustomTextField(
            label: 'Password',
            hint: '••••••••',
            controller: _passCtrl,
            obscureText: _obscure,
            validator: Validators.password,
            suffix: IconButton(
              icon: Icon(_obscure ? Icons.visibility_outlined : Icons.visibility_off_outlined,
                size: 18, color: AppColors.textMuted),
              onPressed: () => setState(() => _obscure = !_obscure),
            ),
          ),
          const SizedBox(height: 24),
          CustomButton(label: 'Masuk', onPressed: _submit, loading: widget.loading),
        ],
      ),
    );
  }
}
