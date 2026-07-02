import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/validators.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/custom_text_field.dart';

class TenantFormPage extends StatefulWidget {
  final String? propertyId;
  final String? roomId;
  const TenantFormPage({super.key, this.propertyId, this.roomId});

  @override
  State<TenantFormPage> createState() => _TenantFormPageState();
}

class _TenantFormPageState extends State<TenantFormPage> {
  int _step = 0; // 0 = Pilih Kamar, 1 = Data Penghuni, 2 = Konfirmasi

  // Step 1
  List<dynamic> _properties = [];
  List<dynamic> _rooms = [];
  String? _selectedPropertyId;
  String? _selectedRoomId;
  Map<String, dynamic>? _selectedRoom;

  // Step 2
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _nikCtrl = TextEditingController();
  final _addressCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _ecNameCtrl = TextEditingController();
  final _ecPhoneCtrl = TextEditingController();
  String _ecRelation = 'Orang Tua';
  DateTime _checkinDate = DateTime.now();

  final _relations = ['Orang Tua', 'Saudara', 'Pasangan', 'Teman', 'Lainnya'];

  bool _loading = true;
  bool _saving = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _selectedPropertyId = widget.propertyId;
    _selectedRoomId = widget.roomId;
    _loadProperties();
  }

  Future<void> _loadProperties() async {
    try {
      final res = await ApiClient.dio.get(ApiConstants.properties);
      setState(() {
        _properties = res.data['data'] ?? [];
        _loading = false;
      });
      if (_selectedPropertyId != null) await _loadRooms(_selectedPropertyId!);
    } catch (_) {
      setState(() {
        _error = 'Gagal memuat properti.';
        _loading = false;
      });
    }
  }

  Future<void> _loadRooms(String propertyId) async {
    final res = await ApiClient.dio.get(
      ApiConstants.rooms(propertyId),
      queryParameters: {'has_vacancy': 'true'},
    );
    final rooms = List<dynamic>.from(res.data['data'] ?? []);
    setState(() {
      _rooms = rooms;
      if (_selectedRoomId != null && _selectedRoom == null) {
        _selectedRoom = rooms.firstWhere(
          (r) => r['_id'] == _selectedRoomId,
          orElse: () => null,
        );
      }
    });
  }

  Future<void> _submit() async {
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      await ApiClient.dio.post(ApiConstants.tenants, data: {
        'property_id': _selectedPropertyId,
        'room_id': _selectedRoomId,
        'full_name': _nameCtrl.text.trim(),
        'nik': _nikCtrl.text.trim(),
        'address_ktp': _addressCtrl.text.trim(),
        'phone': _phoneCtrl.text.trim(),
        'email': _emailCtrl.text.trim().isEmpty ? null : _emailCtrl.text.trim(),
        'emergency_contact_name': _ecNameCtrl.text.trim(),
        'emergency_contact_relation': _ecRelation,
        'emergency_contact_phone': _ecPhoneCtrl.text.trim(),
        'checkin_date': _checkinDate.toIso8601String(),
      });
      if (mounted) context.pop(true);
    } catch (_) {
      setState(() {
        _error = 'Gagal menyimpan data penghuni.';
        _saving = false;
      });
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
          icon: const Icon(
            Icons.chevron_left,
            color: AppColors.textPrimary,
          ),
          onPressed: () {
            if (_step == 0) {
              context.pop();
            } else {
              setState(() => _step--);
            }
          },
        ),
        title: const Text(
          'Check-in Penghuni',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w600,
            color: AppColors.textPrimary,
          ),
        ),
      ),
      body: _loading
          ? const Center(
              child: CircularProgressIndicator(
                color: AppColors.primary,
              ),
            )
          : Column(
              children: [
                _StepIndicator(current: _step),
                Expanded(
                  child: AnimatedSwitcher(
                    duration: const Duration(milliseconds: 200),
                    child: _buildStep(),
                  ),
                ),
              ],
            ),
    );
  }

  Widget _buildStep() {
    switch (_step) {
      case 0:
        return _StepPickRoom(
          key: const ValueKey(0),
          properties: _properties,
          rooms: _rooms,
          selectedPropertyId: _selectedPropertyId,
          selectedRoomId: _selectedRoomId,
          onPropertyChanged: (id) {
            setState(() {
              _selectedPropertyId = id;
              _selectedRoomId = null;
              _rooms = [];
              _selectedRoom = null;
            });
            _loadRooms(id);
          },
          onRoomSelected: (room) => setState(() {
            _selectedRoomId = room['_id'] as String;
            _selectedRoom = room;
          }),
          onNext: () {
            if (_selectedRoomId != null) setState(() => _step = 1);
          },
        );
      case 1:
        return _StepTenantData(
          key: const ValueKey(1),
          formKey: _formKey,
          nameCtrl: _nameCtrl,
          nikCtrl: _nikCtrl,
          addressCtrl: _addressCtrl,
          phoneCtrl: _phoneCtrl,
          emailCtrl: _emailCtrl,
          ecNameCtrl: _ecNameCtrl,
          ecPhoneCtrl: _ecPhoneCtrl,
          ecRelation: _ecRelation,
          relations: _relations,
          checkinDate: _checkinDate,
          onRelationChanged: (v) => setState(() => _ecRelation = v!),
          onDateChanged: (d) => setState(() => _checkinDate = d),
          onNext: () {
            if (_formKey.currentState!.validate()) setState(() => _step = 2);
          },
        );
      default:
        return _StepConfirm(
          key: const ValueKey(2),
          room: _selectedRoom,
          name: _nameCtrl.text,
          phone: _phoneCtrl.text,
          checkinDate: _checkinDate,
          error: _error,
          saving: _saving,
          onConfirm: _submit,
        );
    }
  }
}

// ─── Step Indicator ──────────────────────────────────────────────────────────

class _StepIndicator extends StatelessWidget {
  final int current;
  const _StepIndicator({required this.current});

  @override
  Widget build(BuildContext context) {
    final steps = ['Pilih Kamar', 'Data Penghuni', 'Konfirmasi'];

    return Container(
      color: AppColors.background,
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
      child: Row(
        children: List.generate(steps.length * 2 - 1, (i) {
          if (i.isOdd) {
            return Expanded(
                child: Container(
              height: 1.5,
              color: i ~/ 2 < current ? AppColors.primary : AppColors.border,
            ));
          }
          final step = i ~/ 2;
          final done = step < current;
          final active = step == current;
          return Column(
            children: [
              Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: done
                      ? AppColors.primary
                      : (active ? AppColors.primary : AppColors.border),
                ),
                child: Center(
                  child: done
                      ? const Icon(Icons.check, size: 14, color: Colors.white)
                      : Text(
                          '${step + 1}',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: active ? Colors.white : AppColors.textMuted,
                          ),
                        ),
                ),
              ),
              const SizedBox(height: 4),
              Text(
                steps[step],
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: active ? FontWeight.w600 : FontWeight.w400,
                  color: active ? AppColors.primary : AppColors.textMuted,
                ),
              ),
            ],
          );
        }),
      ),
    );
  }
}

// ─── Step 1: Pilih Kamar ─────────────────────────────────────────────────────

class _StepPickRoom extends StatelessWidget {
  final List<dynamic> properties;
  final List<dynamic> rooms;
  final String? selectedPropertyId;
  final String? selectedRoomId;
  final void Function(String) onPropertyChanged;
  final void Function(Map<String, dynamic>) onRoomSelected;
  final VoidCallback onNext;

  const _StepPickRoom({
    super.key,
    required this.properties,
    required this.rooms,
    required this.selectedPropertyId,
    required this.selectedRoomId,
    required this.onPropertyChanged,
    required this.onRoomSelected,
    required this.onNext,
  });

  static const _schemeLabels = {
    'daily': 'Hari',
    'weekly': 'Minggu',
    'monthly': 'Bulan',
    'yearly': 'Tahun',
  };

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Pilih Properti',
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 8),
                LayoutBuilder(
                  builder: (context, constraints) {
                    const fieldHeight = 48.0;
                    final fieldWidth = constraints.maxWidth;

                    final selectedIndex = properties.indexWhere(
                      (p) => p['_id'] == selectedPropertyId,
                    );

                    final selectedName = selectedIndex == -1
                        ? null
                        : properties[selectedIndex]['name'] as String;

                    return PopupMenuButton<String>(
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
                        onPropertyChanged(v);
                      },
                      itemBuilder: (context) {
                        return properties
                            .map(
                              (p) => PopupMenuItem<String>(
                                value: p['_id'] as String,
                                height: fieldHeight,
                                padding:
                                    const EdgeInsets.symmetric(horizontal: 14),
                                child: SizedBox(
                                  width: fieldWidth - 28,
                                  child: Text(
                                    p['name'] as String,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              ),
                            )
                            .toList();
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
                                child: Text(
                                  selectedName ??
                                      'Klik disini untuk pilih properti',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: selectedName == null
                                        ? AppColors.textMuted
                                        : AppColors.textPrimary,
                                  ),
                                ),
                              ),
                              const Icon(
                                Icons.arrow_drop_down,
                                color: AppColors.textPrimary,
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  },
                ),
                const SizedBox(height: 20),
                if (rooms.isNotEmpty) ...[
                  const Text(
                    'Pilih Kamar Tersedia',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 8),
                  GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    gridDelegate:
                        const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      crossAxisSpacing: 10,
                      mainAxisSpacing: 10,
                      childAspectRatio: 2,
                    ),
                    itemCount: rooms.length,
                    itemBuilder: (_, i) {
                      final room = rooms[i];
                      final selected = room['_id'] == selectedRoomId;
                      return GestureDetector(
                        onTap: () => onRoomSelected(room),
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 150),
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: selected
                                ? AppColors.primaryLight
                                : Colors.white,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: selected
                                  ? AppColors.primary
                                  : AppColors.border,
                              width: selected ? 2 : 1,
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(children: [
                                Text(
                                  'Kamar ${room['room_number']}',
                                  style: const TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w600,
                                    color: AppColors.textPrimary,
                                  ),
                                ),
                                if (selected)
                                  const Row(
                                    children: [
                                      SizedBox(width: 6),
                                      Icon(
                                        Icons.check_circle,
                                        size: 16,
                                        color: AppColors.primary,
                                      ),
                                    ],
                                  ),
                              ]),
                              const SizedBox(height: 4),
                              if ((room['capacity'] ?? 1) > 1) ...[
                                Row(
                                  children: [
                                    const Icon(
                                      Icons.people_outline,
                                      size: 12,
                                      color: AppColors.textMuted,
                                    ),
                                    const SizedBox(width: 3),
                                    Text(
                                      '${room['current_occupants'] ?? 0}/${room['capacity']} penghuni',
                                      style: const TextStyle(
                                        fontSize: 10,
                                        color: AppColors.textMuted,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                              const Spacer(),
                              Row(
                                children: [
                                  Text(
                                    CurrencyFormatter.format(
                                        room['price'] ?? 0),
                                    style: const TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.textPrimary,
                                    ),
                                  ),
                                  Text(
                                    ' / ${_schemeLabels[room['payment_scheme']] ?? 'bulan'}',
                                    style: const TextStyle(
                                      fontSize: 10,
                                      color: AppColors.textMuted,
                                    ),
                                  ),
                                ],
                              )
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ] else if (selectedPropertyId != null)
                  const Center(
                    child: Padding(
                      padding: EdgeInsets.all(24),
                      child: Text(
                        'Tidak ada kamar tersedia.',
                        style: TextStyle(
                          fontSize: 13,
                          color: AppColors.textMuted,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(16),
          child: CustomButton(
            label: 'Selanjutnya',
            onPressed: selectedRoomId != null ? onNext : null,
          ),
        ),
      ],
    );
  }
}

// ─── Step 2: Data Penghuni ───────────────────────────────────────────────────

class _StepTenantData extends StatelessWidget {
  final GlobalKey<FormState> formKey;
  final TextEditingController nameCtrl,
      nikCtrl,
      addressCtrl,
      phoneCtrl,
      emailCtrl,
      ecNameCtrl,
      ecPhoneCtrl;
  final String ecRelation;
  final List<String> relations;
  final DateTime checkinDate;
  final void Function(String?) onRelationChanged;
  final void Function(DateTime) onDateChanged;
  final VoidCallback onNext;

  const _StepTenantData({
    super.key,
    required this.formKey,
    required this.nameCtrl,
    required this.nikCtrl,
    required this.addressCtrl,
    required this.phoneCtrl,
    required this.emailCtrl,
    required this.ecNameCtrl,
    required this.ecPhoneCtrl,
    required this.ecRelation,
    required this.relations,
    required this.checkinDate,
    required this.onRelationChanged,
    required this.onDateChanged,
    required this.onNext,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Expanded(
          child: Form(
            key: formKey,
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _sectionLabel('Identitas Diri'),
                  CustomTextField(
                      label: 'Nama Lengkap (sesuai KTP)',
                      hint: 'John Doe',
                      controller: nameCtrl,
                      validator: (v) => Validators.required(v, 'Nama')),
                  const SizedBox(height: 12),
                  CustomTextField(
                      label: 'NIK',
                      hint: '3273xxxxxxxxxxxx',
                      controller: nikCtrl,
                      keyboardType: TextInputType.number,
                      validator: Validators.nik),
                  const SizedBox(height: 12),
                  CustomTextField(
                      label: 'Alamat sesuai KTP',
                      controller: addressCtrl,
                      maxLines: 2,
                      validator: (v) => Validators.required(v, 'Alamat')),
                  const SizedBox(height: 12),
                  CustomTextField(
                      label: 'No. HP',
                      hint: '0812xxxxxxxx',
                      controller: phoneCtrl,
                      keyboardType: TextInputType.phone,
                      validator: Validators.phone),
                  const SizedBox(height: 12),
                  CustomTextField(
                      label: 'Email (opsional)',
                      hint: 'nama@email.com',
                      controller: emailCtrl,
                      keyboardType: TextInputType.emailAddress),
                  const SizedBox(height: 20),
                  _sectionLabel('Kontak Darurat'),
                  CustomTextField(
                    label: 'Nama Kontak',
                    controller: ecNameCtrl,
                    validator: (v) => Validators.required(v, 'Kontak darurat'),
                  ),
                  const SizedBox(height: 12),
                  _dropdownField(
                    'Hubungan',
                    relations
                        .map((r) => DropdownMenuItem(value: r, child: Text(r)))
                        .toList(),
                    ecRelation,
                    onRelationChanged,
                  ),
                  const SizedBox(height: 12),
                  CustomTextField(
                    label: 'No. HP Kontak Darurat',
                    controller: ecPhoneCtrl,
                    keyboardType: TextInputType.phone,
                    validator: Validators.phone,
                  ),
                  const SizedBox(height: 20),
                  _sectionLabel('Tanggal Mulai Sewa'),
                  GestureDetector(
                    onTap: () async {
                      final picked = await showDatePicker(
                        context: context,
                        initialDate: checkinDate,
                        firstDate: DateTime(2020),
                        lastDate: DateTime.now().add(
                          const Duration(days: 365),
                        ),
                      );
                      if (picked != null) onDateChanged(picked);
                    },
                    child: Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(
                          color: AppColors.border,
                        ),
                      ),
                      child: Row(children: [
                        const Icon(
                          Icons.calendar_today_outlined,
                          size: 16,
                          color: AppColors.textMuted,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          '${checkinDate.day}/${checkinDate.month}/${checkinDate.year}',
                          style: const TextStyle(
                            fontSize: 14,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ]),
                    ),
                  ),
                  const SizedBox(height: 24),
                ],
              ),
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(16),
          child: CustomButton(label: 'Selanjutnya', onPressed: onNext),
        ),
      ],
    );
  }

  Widget _sectionLabel(String label) => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Text(
          label,
          style: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: AppColors.textPrimary,
          ),
        ),
      );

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
}

// ─── Step 3: Konfirmasi ──────────────────────────────────────────────────────

class _StepConfirm extends StatelessWidget {
  final Map<String, dynamic>? room;
  final String name;
  final String phone;
  final DateTime checkinDate;
  final String? error;
  final bool saving;
  final VoidCallback onConfirm;

  const _StepConfirm({
    super.key,
    required this.room,
    required this.name,
    required this.phone,
    required this.checkinDate,
    this.error,
    required this.saving,
    required this.onConfirm,
  });

  static const _schemeLabels = {
    'daily': 'Hari',
    'weekly': 'Minggu',
    'monthly': 'Bulan',
    'yearly': 'Tahun',
  };

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Ringkasan Check-in',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.textInverse,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: AppColors.border,
                    ),
                  ),
                  child: Column(
                    children: [
                      _row('Kamar',
                          room != null ? 'No. ${room!['room_number']}' : '-'),
                      _row(
                          'Harga',
                          room != null
                              ? '${CurrencyFormatter.format(room!['price'] ?? 0)} / ${_schemeLabels[room!['payment_scheme']] ?? 'bulan'}'
                              : '-'),
                      const Divider(height: 24),
                      _row('Nama Penghuni', name),
                      _row('No. HP', phone),
                      _row('Tanggal Mulai',
                          '${checkinDate.day}/${checkinDate.month}/${checkinDate.year}'),
                    ],
                  ),
                ),
                if (error != null) ...[
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppColors.dangerBg,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      error!,
                      style: const TextStyle(
                        fontSize: 13,
                        color: AppColors.danger,
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(16),
          child: CustomButton(
            label: 'Konfirmasi Check-in',
            onPressed: onConfirm,
            loading: saving,
          ),
        ),
      ],
    );
  }

  Widget _row(String label, String value) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Row(children: [
          SizedBox(
            width: 130,
            child: Text(
              label,
              style: const TextStyle(
                fontSize: 13,
                color: AppColors.textMuted,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: AppColors.textPrimary,
              ),
            ),
          ),
        ]),
      );
}
