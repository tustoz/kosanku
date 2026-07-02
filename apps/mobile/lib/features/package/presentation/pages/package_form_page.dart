import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/custom_text_field.dart';

class PackageFormPage extends StatefulWidget {
  const PackageFormPage({super.key});

  @override
  State<PackageFormPage> createState() => _PackageFormPageState();
}

class _PackageFormPageState extends State<PackageFormPage> {
  final _formKey = GlobalKey<FormState>();
  final _trackingCtrl = TextEditingController();
  final _senderCtrl = TextEditingController();
  final _descCtrl = TextEditingController();

  List<dynamic> _properties = [];
  List<dynamic> _tenants = [];
  String? _selectedPropertyId;
  String? _selectedTenantId;
  String _courier = 'JNE';
  bool _loading = true;
  bool _saving = false;
  String? _error;

  final _couriers = [
    'JNE',
    'J&T',
    'SiCepat',
    'GoSend',
    'GrabExpress',
    'Lainnya'
  ];

  @override
  void initState() {
    super.initState();
    _loadProperties();
  }

  Future<void> _loadProperties() async {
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

  Future<void> _loadTenants(String propertyId) async {
    final res = await ApiClient.dio.get(ApiConstants.tenants,
        queryParameters: {'property_id': propertyId, 'status': 'active'});
    setState(() {
      _tenants = res.data['data'] ?? [];
      _selectedTenantId = null;
    });
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedPropertyId == null || _selectedTenantId == null) {
      setState(() => _error = 'Pilih properti dan penghuni.');
      return;
    }
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      await ApiClient.dio.post(ApiConstants.packages, data: {
        'property_id': _selectedPropertyId,
        'tenant_id': _selectedTenantId,
        'tracking_number': _trackingCtrl.text.trim().isEmpty
            ? null
            : _trackingCtrl.text.trim(),
        'sender':
            _senderCtrl.text.trim().isEmpty ? null : _senderCtrl.text.trim(),
        'courier': _courier,
        'description':
            _descCtrl.text.trim().isEmpty ? null : _descCtrl.text.trim(),
        'arrived_at': DateTime.now().toIso8601String(),
      });
      if (mounted) context.pop(true);
    } catch (_) {
      setState(() => _error = 'Gagal menyimpan data paket.');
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
          'Input Paket Masuk',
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
                        _selectedPropertyId, (v) {
                      setState(() {
                        _selectedPropertyId = v;
                      });
                      if (v != null) _loadTenants(v);
                    }),
                    const SizedBox(height: 12),
                    _dropdownField(
                        'Penghuni',
                        _tenants
                            .map((t) => DropdownMenuItem(
                                value: t['_id'] as String,
                                child: Text(t['full_name'] as String)))
                            .toList(),
                        _selectedTenantId,
                        (v) => setState(() => _selectedTenantId = v)),
                    const SizedBox(height: 12),
                    _dropdownField(
                        'Kurir',
                        _couriers
                            .map((c) =>
                                DropdownMenuItem(value: c, child: Text(c)))
                            .toList(),
                        _courier,
                        (v) => setState(() => _courier = v ?? _courier)),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'No. Resi (opsional)',
                        hint: 'JNE1234567',
                        controller: _trackingCtrl),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'Pengirim (opsional)', controller: _senderCtrl),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'Keterangan (opsional)',
                        controller: _descCtrl,
                        maxLines: 2),
                    const SizedBox(height: 32),
                    CustomButton(
                        label: 'Simpan Paket',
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
