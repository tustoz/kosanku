import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/validators.dart';
import '../../../../core/utils/thousand_separator_formatter.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/custom_text_field.dart';

class ExpenseFormPage extends StatefulWidget {
  const ExpenseFormPage({super.key});

  @override
  State<ExpenseFormPage> createState() => _ExpenseFormPageState();
}

class _ExpenseFormPageState extends State<ExpenseFormPage> {
  final _formKey = GlobalKey<FormState>();
  final _descCtrl = TextEditingController();
  final _amountCtrl = TextEditingController();

  List<dynamic> _properties = [];
  List<dynamic> _categories = [];
  String? _selectedPropertyId;
  String? _selectedCategoryId;
  DateTime _expenseDate = DateTime.now();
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
      final res = await Future.wait([
        ApiClient.dio.get(ApiConstants.properties),
        ApiClient.dio.get(ApiConstants.expenseCategories),
      ]);
      setState(() {
        _properties = res[0].data['data'] ?? [];
        _categories = res[1].data['data'] ?? [];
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
    if (_selectedPropertyId == null || _selectedCategoryId == null) {
      setState(() => _error = 'Pilih properti dan kategori.');
      return;
    }
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      await ApiClient.dio.post(ApiConstants.expenses, data: {
        'property_id': _selectedPropertyId,
        'category_id': _selectedCategoryId,
        'amount': int.tryParse(_amountCtrl.text.replaceAll('.', '')) ?? 0,
        'description': _descCtrl.text.trim(),
        'expense_date': _expenseDate.toIso8601String(),
      });
      if (mounted) context.pop(true);
    } catch (_) {
      setState(() => _error = 'Gagal menyimpan pengeluaran.');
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
        leadingWidth: 40,
        titleSpacing: 0,
        leading: IconButton(
          icon: const Icon(Icons.chevron_left, color: AppColors.textPrimary),
          onPressed: () => context.pop(),
        ),
        title: const Text(
          'Tambah Pengeluaran',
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
                    _dropdownField(
                        'Kategori',
                        _categories
                            .map((c) => DropdownMenuItem(
                                value: c['_id'] as String,
                                child: Text(c['name'] as String)))
                            .toList(),
                        _selectedCategoryId,
                        (v) => setState(() => _selectedCategoryId = v)),
                    const SizedBox(height: 12),
                    CustomTextField(
                      label: 'Jumlah (Rp)',
                      hint: '500.000',
                      controller: _amountCtrl,
                      keyboardType: TextInputType.number,
                      inputFormatters: [ThousandSeparatorFormatter()],
                      validator: (v) => Validators.positiveNumber(v, 'Jumlah'),
                    ),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'Keterangan',
                        controller: _descCtrl,
                        maxLines: 2,
                        validator: (v) => Validators.required(v, 'Keterangan')),
                    const SizedBox(height: 12),
                    const Text('Tanggal Pengeluaran',
                        style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textPrimary)),
                    const SizedBox(height: 6),
                    GestureDetector(
                      onTap: () async {
                        final picked = await showDatePicker(
                            context: context,
                            initialDate: _expenseDate,
                            firstDate: DateTime(2020),
                            lastDate: DateTime.now());
                        if (picked != null) {
                          setState(() => _expenseDate = picked);
                        }
                      },
                      child: Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: AppColors.border)),
                        child: Row(children: [
                          const Icon(Icons.calendar_today_outlined,
                              size: 16, color: AppColors.textMuted),
                          const SizedBox(width: 8),
                          Text(
                              '${_expenseDate.day}/${_expenseDate.month}/${_expenseDate.year}',
                              style: const TextStyle(
                                  fontSize: 14, color: AppColors.textPrimary)),
                        ]),
                      ),
                    ),
                    const SizedBox(height: 32),
                    CustomButton(
                        label: 'Simpan Pengeluaran',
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
