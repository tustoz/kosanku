import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/storage/secure_storage.dart';
import '../../../../core/utils/validators.dart';
import '../../../../features/auth/domain/entities/user_entity.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/custom_text_field.dart';

class EditProfilePage extends StatefulWidget {
  const EditProfilePage({super.key});

  @override
  State<EditProfilePage> createState() => _EditProfilePageState();
}

class _EditProfilePageState extends State<EditProfilePage> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();

  bool _loading = true;
  bool _saving = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadUser();
  }

  Future<void> _loadUser() async {
    final data = await SecureStorage.getUser();
    if (data != null) {
      final u = UserEntity.fromJson(data);
      _nameCtrl.text = u.fullName;
      _phoneCtrl.text = u.phone ?? '';
      _emailCtrl.text = u.email;
    }
    setState(() => _loading = false);
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      final res = await ApiClient.dio.patch(ApiConstants.usersMe, data: {
        'full_name': _nameCtrl.text.trim(),
        'phone': _phoneCtrl.text.trim(),
      });
      // Update cached user so the rest of the app reflects the change
      final updated = res.data['data'] as Map<String, dynamic>;
      final current = await SecureStorage.getUser() ?? {};
      current['full_name'] = updated['full_name'] ?? _nameCtrl.text.trim();
      current['phone'] = updated['phone'] ?? _phoneCtrl.text.trim();
      await SecureStorage.saveUser(current);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text('Profil berhasil diperbarui.'),
              backgroundColor: AppColors.success),
        );
        context.pop(true);
      }
    } on DioException catch (e) {
      setState(() => _error = e.response?.data?['error']?['message'] ??
          'Gagal memperbarui profil.');
    } catch (_) {
      setState(() => _error = 'Terjadi kesalahan tidak terduga.');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        leadingWidth: 40,
        titleSpacing: 0,
        leading: IconButton(
          icon: const Icon(Icons.chevron_left, color: AppColors.textPrimary),
          onPressed: () => context.pop(),
        ),
        title: const Text(
          'Edit Profil',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w600,
            color: AppColors.textPrimary,
          ),
        ),
      ),
      body: _loading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.primary))
          : Form(
              key: _formKey,
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (_error != null) ...[
                      Container(
                        padding: const EdgeInsets.all(12),
                        margin: const EdgeInsets.only(bottom: 16),
                        decoration: BoxDecoration(
                            color: AppColors.dangerBg,
                            borderRadius: BorderRadius.circular(8)),
                        child: Text(_error!,
                            style: const TextStyle(
                                fontSize: 13, color: AppColors.danger)),
                      ),
                    ],
                    CustomTextField(
                      label: 'Nama Lengkap',
                      controller: _nameCtrl,
                      validator: (v) => Validators.required(v, 'Nama'),
                    ),
                    const SizedBox(height: 12),
                    CustomTextField(
                      label: 'No. HP',
                      hint: '0812xxxxxxx',
                      controller: _phoneCtrl,
                      keyboardType: TextInputType.phone,
                      validator: Validators.phone,
                    ),
                    const SizedBox(height: 12),
                    CustomTextField(
                      label: 'Email',
                      controller: _emailCtrl,
                      enabled: false, // email tidak bisa diubah dari sini
                    ),
                    const SizedBox(height: 4),
                    const Text(
                        'Email tidak dapat diubah. Hubungi administrator.',
                        style: TextStyle(
                            fontSize: 11, color: AppColors.textMuted)),
                    const SizedBox(height: 32),
                    CustomButton(
                        label: 'Simpan Perubahan',
                        onPressed: _save,
                        loading: _saving),
                  ],
                ),
              ),
            ),
    );
  }
}
