import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/custom_text_field.dart';

class VisitorFormPage extends StatefulWidget {
  const VisitorFormPage({super.key});

  @override
  State<VisitorFormPage> createState() => _VisitorFormPageState();
}

class _VisitorFormPageState extends State<VisitorFormPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _purposeCtrl = TextEditingController();
  final _plateCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();

  List<dynamic> _properties = [];
  String? _selectedPropertyId;
  bool _loading = true;
  bool _saving = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await ApiClient.dio.get(ApiConstants.properties);
      setState(() {
        _properties = res.data['data'] ?? [];
        _loading = false;
      });
    } catch (_) {
      setState(() {
        _error = 'Gagal memuat data.';
        _loading = false;
      });
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedPropertyId == null) {
      setState(() => _error = 'Pilih properti terlebih dahulu.');
      return;
    }
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      await ApiClient.dio.post(ApiConstants.visitors, data: {
        'property_id': _selectedPropertyId,
        'visitor_name': _nameCtrl.text.trim(),
        'visitor_phone':
            _phoneCtrl.text.trim().isEmpty ? null : _phoneCtrl.text.trim(),
        'purpose':
            _purposeCtrl.text.trim().isEmpty ? null : _purposeCtrl.text.trim(),
        'vehicle_plate':
            _plateCtrl.text.trim().isEmpty ? null : _plateCtrl.text.trim(),
        'notes': _notesCtrl.text.trim().isEmpty ? null : _notesCtrl.text.trim(),
        'check_in_time': DateTime.now().toIso8601String(),
      });
      if (mounted) context.pop(true);
    } catch (_) {
      setState(() => _error = 'Gagal menyimpan data tamu.');
    } finally {
      setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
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
          'Input Tamu Masuk',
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
                    if (_error != null) _errorBanner(_error!),
                    _dropdownField(
                        'Properti',
                        _properties
                            .map((p) => DropdownMenuItem(
                                value: p['_id'] as String,
                                child: Text(p['name'] as String)))
                            .toList(),
                        _selectedPropertyId,
                        (v) => setState(() => _selectedPropertyId = v)),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'Nama Tamu',
                        hint: 'John Doe',
                        controller: _nameCtrl,
                        validator: (v) => v == null || v.trim().isEmpty
                            ? 'Nama wajib diisi.'
                            : null),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'No. HP Tamu (opsional)',
                        controller: _phoneCtrl,
                        keyboardType: TextInputType.phone),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'Tujuan Kunjungan (opsional)',
                        controller: _purposeCtrl),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'No. Plat Kendaraan (opsional)',
                        hint: 'B 1234 AB',
                        controller: _plateCtrl),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'Catatan (opsional)',
                        controller: _notesCtrl,
                        maxLines: 2),
                    const SizedBox(height: 32),
                    CustomButton(
                        label: 'Catat Tamu Masuk',
                        onPressed: _submit,
                        loading: _saving),
                  ],
                ),
              ),
            ),
    );
  }

  Widget _dropdownField<T>(
    String label,
    List<DropdownMenuItem<T>> items,
    T? value,
    void Function(T?) onChanged,
  ) {
    const fieldHeight = 48.0;

    DropdownMenuItem<T>? selectedItem;

    for (final item in items) {
      if (item.value == value) {
        selectedItem = item;
        break;
      }
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w600,
            color: AppColors.textPrimary,
          ),
        ),
        const SizedBox(height: 6),
        LayoutBuilder(
          builder: (context, constraints) {
            final fieldWidth = constraints.maxWidth;

            return PopupMenuButton<T>(
              color: Colors.white,
              position: PopupMenuPosition.under,
              constraints: BoxConstraints.tightFor(
                width: fieldWidth,
              ),
              padding: EdgeInsets.zero,
              offset: const Offset(0, 0),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
              onSelected: (v) {
                onChanged(v);
              },
              itemBuilder: (context) {
                return items.map((item) {
                  return PopupMenuItem<T>(
                    value: item.value,
                    height: fieldHeight,
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                    child: SizedBox(
                      width: fieldWidth - 28,
                      child: DefaultTextStyle(
                        style: const TextStyle(
                          fontSize: 14,
                          color: AppColors.textPrimary,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        child: item.child,
                      ),
                    ),
                  );
                }).toList();
              },
              child: SizedBox(
                width: fieldWidth,
                height: fieldHeight,
                child: InputDecorator(
                  decoration: InputDecoration(
                    filled: true,
                    fillColor: Colors.white,
                    contentPadding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 10,
                    ),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide: const BorderSide(
                        color: AppColors.border,
                      ),
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide: const BorderSide(
                        color: AppColors.border,
                      ),
                    ),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: selectedItem == null
                            ? Text(
                                'Pilih $label',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  color: AppColors.textMuted,
                                  fontSize: 14,
                                ),
                              )
                            : DefaultTextStyle(
                                style: const TextStyle(
                                  color: AppColors.textPrimary,
                                  fontSize: 14,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                child: selectedItem.child,
                              ),
                      ),
                      const SizedBox(width: 8),
                      const Icon(
                        Icons.arrow_drop_down,
                        color: AppColors.textMuted,
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
      ],
    );
  }

  Widget _errorBanner(String msg) => Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
            color: AppColors.dangerBg, borderRadius: BorderRadius.circular(8)),
        child: Text(msg,
            style: const TextStyle(fontSize: 13, color: AppColors.danger)),
      );
}
