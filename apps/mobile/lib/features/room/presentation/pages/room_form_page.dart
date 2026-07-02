import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/validators.dart';
import '../../../../core/utils/thousand_separator_formatter.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/custom_text_field.dart';
import '../../../../shared/widgets/photo_gallery_widget.dart';

class RoomFormPage extends StatefulWidget {
  final String propertyId;
  final String? roomId;
  const RoomFormPage({super.key, required this.propertyId, this.roomId});

  @override
  State<RoomFormPage> createState() => _RoomFormPageState();
}

class _RoomFormPageState extends State<RoomFormPage> {
  final _formKey = GlobalKey<FormState>();
  final _numberCtrl = TextEditingController();
  final _floorCtrl = TextEditingController();
  final _priceCtrl = TextEditingController();
  final _priceSharingCtrl = TextEditingController();
  final _capacityCtrl = TextEditingController(text: '1');
  String _paymentScheme = 'monthly';

  // Edit mode: server-backed photos. Add mode: locally staged images.
  List<dynamic> _photos = [];
  final List<XFile> _localPhotos = [];
  List<dynamic> _tenants = [];

  bool _loading = false;
  bool _saving = false;
  String? _error;

  static const int _maxPhotos =
      5; // backend membatasi maksimal 5 foto per kamar

  final _schemes = [
    ('daily', 'Harian'),
    ('weekly', 'Mingguan'),
    ('monthly', 'Bulanan'),
    ('yearly', 'Tahunan'),
  ];

  bool get _isEdit => widget.roomId != null;

  @override
  void initState() {
    super.initState();
    if (_isEdit) _loadExisting();
  }

  Future<void> _loadExisting() async {
    setState(() => _loading = true);
    try {
      final base = ApiConstants.roomById(widget.propertyId, widget.roomId!);
      final results = await Future.wait([
        ApiClient.dio.get(base),
        ApiClient.dio.get('$base/photos'),
        ApiClient.dio.get(ApiConstants.tenants, queryParameters: {
          'room_id': widget.roomId,
          'status': 'active',
          'limit': '10',
        }),
      ]);
      final d = results[0].data['data'] as Map<String, dynamic>;
      _numberCtrl.text = d['room_number'] ?? '';
      _floorCtrl.text = d['floor'] ?? '';
      final price = d['price'];
      _priceCtrl.text = price != null
          ? ThousandSeparatorFormatter.formatValue(price as num)
          : '';
      _capacityCtrl.text = '${d['capacity'] ?? 1}';
      _paymentScheme = d['payment_scheme'] ?? 'monthly';
      final priceSharing = d['price_sharing'];
      _priceSharingCtrl.text = priceSharing != null
          ? ThousandSeparatorFormatter.formatValue(priceSharing as num)
          : '';
      _photos = List<dynamic>.from(results[1].data['data'] ?? []);
      _tenants = List<dynamic>.from(results[2].data['data'] ?? []);
    } catch (_) {
      setState(() => _error = 'Gagal memuat data kamar.');
    } finally {
      setState(() => _loading = false);
    }
  }

  Future<void> _reloadPhotos() async {
    try {
      final base = ApiConstants.roomById(widget.propertyId, widget.roomId!);
      final res = await ApiClient.dio.get('$base/photos');
      setState(() => _photos = List<dynamic>.from(res.data['data'] ?? []));
    } catch (_) {/* keep existing */}
  }

  // ── Add-mode local staging ──────────────────────────────────────────────
  Future<void> _pickLocalPhotos() async {
    final remaining = _maxPhotos - _localPhotos.length;
    if (remaining <= 0) {
      setState(
          () => _error = 'Batas maksimal $_maxPhotos foto sudah tercapai.');
      return;
    }
    final picked =
        await ImagePicker().pickMultiImage(imageQuality: 85, maxWidth: 1920);
    if (picked.isEmpty) return;
    setState(() {
      _localPhotos.addAll(picked.take(remaining));
      _error = null;
    });
  }

  String _mimeType(String filename) {
    final ext = filename.split('.').last.toLowerCase();
    switch (ext) {
      case 'png':
        return 'image/png';
      case 'webp':
        return 'image/webp';
      default:
        return 'image/jpeg';
    }
  }

  Future<void> _uploadLocalPhotos(String roomId) async {
    final base = '${ApiConstants.rooms(widget.propertyId)}/$roomId/photos';
    for (final file in _localPhotos) {
      final bytes = await file.readAsBytes();
      final formData = FormData.fromMap({
        'photo': MultipartFile.fromBytes(
          bytes,
          filename: file.name,
          contentType: DioMediaType.parse(_mimeType(file.name)),
        ),
      });
      await ApiClient.dio.post(
        base,
        data: formData,
        options: Options(contentType: 'multipart/form-data'),
      );
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _saving = true;
      _error = null;
    });
    final capacity = int.tryParse(_capacityCtrl.text) ?? 1;
    final sharingRaw = _priceSharingCtrl.text.replaceAll('.', '');
    final payload = {
      'room_number': _numberCtrl.text.trim(),
      'floor': _floorCtrl.text.trim().isEmpty ? null : _floorCtrl.text.trim(),
      'price': int.tryParse(_priceCtrl.text.replaceAll('.', '')) ?? 0,
      'price_sharing': capacity > 1 && sharingRaw.isNotEmpty
          ? int.tryParse(sharingRaw)
          : null,
      'capacity': capacity,
      'is_sharing': capacity > 1,
      'payment_scheme': _paymentScheme,
    };
    try {
      if (_isEdit) {
        await ApiClient.dio.patch(
            ApiConstants.roomById(widget.propertyId, widget.roomId!),
            data: payload);
      } else {
        final res = await ApiClient.dio
            .post(ApiConstants.rooms(widget.propertyId), data: payload);
        final newId = res.data['data']?['_id'] as String?;
        if (newId != null && _localPhotos.isNotEmpty) {
          await _uploadLocalPhotos(newId);
        }
      }
      if (mounted) context.pop(true);
    } on DioException catch (e) {
      final msg = e.response?.data?['error']?['message'] ??
          e.response?.data?['error']?['details']?.toString() ??
          'Gagal menyimpan data kamar.';
      setState(() => _error = msg);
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
        title: Text(
          _isEdit ? 'Edit Kamar' : 'Tambah Kamar',
          style: const TextStyle(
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
                    if (_isEdit && _tenants.isNotEmpty) ...[
                      _TenantInfoCard(
                        roomNumber: _numberCtrl.text,
                        floor: _floorCtrl.text,
                        capacity: int.tryParse(_capacityCtrl.text) ?? 1,
                        isSharing: (int.tryParse(_capacityCtrl.text) ?? 1) > 1,
                        tenants: _tenants,
                      ),
                      const SizedBox(height: 16),
                    ],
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
                    Row(children: [
                      Expanded(
                        child: CustomTextField(
                          label: 'Nomor Kamar',
                          hint: 'A1 atau 101',
                          controller: _numberCtrl,
                          validator: (v) =>
                              Validators.required(v, 'Nomor kamar'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: CustomTextField(
                            label: 'Lantai (opsional)',
                            hint: '1',
                            controller: _floorCtrl),
                      ),
                    ]),
                    const SizedBox(height: 12),
                    CustomTextField(
                      label: 'Harga Sewa (Rp)',
                      hint: '1.500.000',
                      controller: _priceCtrl,
                      keyboardType: TextInputType.number,
                      inputFormatters: [ThousandSeparatorFormatter()],
                      validator: (v) =>
                          Validators.positiveNumber(v, 'Harga sewa'),
                    ),
                    const SizedBox(height: 12),
                    CustomTextField(
                      label: 'Kapasitas (jumlah penghuni maks)',
                      hint: '1',
                      controller: _capacityCtrl,
                      keyboardType: TextInputType.number,
                      onChanged: (_) => setState(() {}),
                      validator: (v) =>
                          Validators.positiveNumber(v, 'Kapasitas'),
                    ),
                    if ((int.tryParse(_capacityCtrl.text) ?? 1) > 1) ...[
                      const SizedBox(height: 12),
                      CustomTextField(
                        label:
                            'Harga Sharing (Rp) - total harga sewa ketika dihuni lebih dari 1 orang',
                        hint: '2.400.000',
                        controller: _priceSharingCtrl,
                        keyboardType: TextInputType.number,
                        inputFormatters: [ThousandSeparatorFormatter()],
                      ),
                    ],
                    const SizedBox(height: 16),
                    const Text(
                      'Skema Pembayaran',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 8),
                    // Horizontal scroll — biarkan overflow, bisa di-slide
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      physics: const BouncingScrollPhysics(),
                      child: Row(
                        children: _schemes.map((s) {
                          final isSelected = _paymentScheme == s.$1;
                          return Padding(
                            padding: const EdgeInsets.only(right: 8),
                            child: GestureDetector(
                              onTap: () =>
                                  setState(() => _paymentScheme = s.$1),
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 16, vertical: 9),
                                decoration: BoxDecoration(
                                  color: isSelected
                                      ? AppColors.primary
                                      : Colors.white,
                                  borderRadius: BorderRadius.circular(999),
                                  border: Border.all(
                                      color: isSelected
                                          ? AppColors.primary
                                          : AppColors.border),
                                ),
                                child: Text(s.$2,
                                    style: TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w600,
                                      color: isSelected
                                          ? Colors.white
                                          : AppColors.textSecondary,
                                    )),
                              ),
                            ),
                          );
                        }).toList(),
                      ),
                    ),

                    const SizedBox(height: 24),
                    // ── Foto Kamar ─────────────────────────────────────────
                    const Row(children: [
                      Icon(Icons.photo_library_outlined,
                          size: 18, color: AppColors.textSecondary),
                      SizedBox(width: 8),
                      Text('Foto Kamar',
                          style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AppColors.textPrimary)),
                    ]),
                    const SizedBox(height: 4),
                    const Text('Maksimal 5 foto per kamar.',
                        style: TextStyle(
                            fontSize: 12, color: AppColors.textMuted)),
                    const SizedBox(height: 12),

                    if (_isEdit)
                      PhotoGalleryWidget(
                        photos: _photos,
                        uploadUrl:
                            '${ApiConstants.rooms(widget.propertyId)}/${widget.roomId}/photos',
                        deleteUrl: (photoId) =>
                            '${ApiConstants.rooms(widget.propertyId)}/${widget.roomId}/photos/$photoId',
                        maxPhotos: _maxPhotos,
                        onChanged: _reloadPhotos,
                      )
                    else
                      _LocalPhotoStaging(
                        files: _localPhotos,
                        maxPhotos: _maxPhotos,
                        onAdd: _pickLocalPhotos,
                        onRemove: (i) =>
                            setState(() => _localPhotos.removeAt(i)),
                      ),

                    const SizedBox(height: 32),
                    CustomButton(
                      label: _isEdit ? 'Simpan Perubahan' : 'Tambah Kamar',
                      onPressed: _submit,
                      loading: _saving,
                    ),
                    const SizedBox(height: 24),
                  ],
                ),
              ),
            ),
    );
  }
}

// ── Local staging gallery (add mode, before room exists) ─────────────────────

class _LocalPhotoStaging extends StatelessWidget {
  final List<XFile> files;
  final int maxPhotos;
  final VoidCallback onAdd;
  final void Function(int index) onRemove;

  const _LocalPhotoStaging({
    required this.files,
    required this.maxPhotos,
    required this.onAdd,
    required this.onRemove,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('${files.length}/$maxPhotos foto dipilih',
                style:
                    const TextStyle(fontSize: 12, color: AppColors.textMuted)),
          ],
        ),
        const SizedBox(height: 10),
        if (files.isEmpty)
          GestureDetector(
            onTap: onAdd,
            child: Container(
              height: 100,
              width: double.infinity,
              decoration: BoxDecoration(
                color: AppColors.textInverse,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppColors.border),
              ),
              child: const Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.add_photo_alternate_outlined,
                        size: 28, color: AppColors.primary),
                    SizedBox(height: 6),
                    Text('Tap untuk memilih foto',
                        style:
                            TextStyle(fontSize: 12, color: AppColors.primary)),
                  ]),
            ),
          )
        else
          SizedBox(
            height: 110,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: files.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (_, i) => Stack(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(10),
                    child: _LocalThumb(file: files[i]),
                  ),
                  Positioned(
                    top: 4,
                    right: 4,
                    child: GestureDetector(
                      onTap: () => onRemove(i),
                      child: Container(
                        padding: const EdgeInsets.all(4),
                        decoration: BoxDecoration(
                          color: Colors.black.withValues(alpha: 0.6),
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(Icons.close,
                            size: 12, color: Colors.white),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }
}

class _TenantInfoCard extends StatelessWidget {
  final String roomNumber;
  final String floor;
  final int capacity;
  final bool isSharing;
  final List<dynamic> tenants;

  const _TenantInfoCard({
    required this.roomNumber,
    required this.floor,
    required this.capacity,
    required this.isSharing,
    required this.tenants,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.textInverse,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: AppColors.primary.withValues(alpha: 0.12),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _RoomHeader(
            roomNumber: roomNumber,
            floor: floor,
            capacity: capacity,
            isSharing: isSharing,
          ),
          Divider(
            height: 1,
            thickness: 1,
            color: AppColors.primary.withValues(alpha: 0.08),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _SectionTitle(count: tenants.length),
                const SizedBox(height: 10),
                if (tenants.isEmpty)
                  const _EmptyTenantState()
                else
                  ...tenants.map(
                    (tenant) => Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: _TenantTile(
                        tenant: tenant,
                        formatDate: _fmtDate,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  String _fmtDate(dynamic raw) {
    if (raw == null) return '-';

    try {
      final date = DateTime.parse(raw.toString()).toLocal();
      return '${date.day}/${date.month}/${date.year}';
    } catch (_) {
      return '-';
    }
  }
}

class _RoomHeader extends StatelessWidget {
  final String roomNumber;
  final String floor;
  final int capacity;
  final bool isSharing;

  const _RoomHeader({
    required this.roomNumber,
    required this.floor,
    required this.capacity,
    required this.isSharing,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(14, 14, 14, 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 32,
                height: 32,
                decoration: BoxDecoration(
                  color: AppColors.primary.withValues(alpha: 0.10),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Icon(
                  Icons.meeting_room_outlined,
                  size: 18,
                  color: AppColors.primary,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  'Kamar $roomNumber',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                    height: 1.2,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              if (floor.isNotEmpty)
                _InfoChip(
                  icon: Icons.layers_outlined,
                  label: 'Lantai $floor',
                ),
              _InfoChip(
                icon: Icons.people_outline,
                label: 'Kapasitas $capacity',
              ),
              _InfoChip(
                icon: isSharing ? Icons.group_outlined : Icons.person_outline,
                label: isSharing ? 'Sharing' : 'Non-Sharing',
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _SectionTitle extends StatelessWidget {
  final int count;

  const _SectionTitle({
    required this.count,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Text(
          'Penghuni Aktif ($count)',
          style: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: AppColors.textPrimary,
            height: 1.2,
          ),
        ),
      ],
    );
  }
}

class _TenantTile extends StatelessWidget {
  final dynamic tenant;
  final String Function(dynamic raw) formatDate;

  const _TenantTile({
    required this.tenant,
    required this.formatDate,
  });

  @override
  Widget build(BuildContext context) {
    final emergencyName = tenant['emergency_contact_name'];
    final emergencyRelation = tenant['emergency_contact_relation'] ?? '-';
    final emergencyPhone = tenant['emergency_contact_phone'] ?? '-';

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.primaryLight.withValues(alpha: 0.45),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: AppColors.primary.withValues(alpha: 0.08),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            tenant['full_name'] ?? '-',
            style: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: AppColors.textPrimary,
              height: 1.25,
            ),
          ),
          const SizedBox(height: 8),
          _DetailRow(
            label: 'NIK:',
            text: tenant['nik'] ?? '-',
          ),
          _DetailRow(
            label: 'No. HP:',
            text: tenant['phone'] ?? '-',
          ),
          if ((tenant['email'] ?? '').isNotEmpty)
            _DetailRow(
              label: 'Email:',
              text: tenant['email'],
            ),
          _DetailRow(
            label: 'Tanggal Masuk:',
            text: formatDate(tenant['checkin_date']),
          ),
          if ((tenant['address_ktp'] ?? '').isNotEmpty)
            _DetailRow(
              label: 'Alamat KTP:',
              text: tenant['address_ktp'],
            ),
          if (emergencyName != null)
            _DetailRow(
              label: 'Kontak Darurat:',
              text: '$emergencyName ($emergencyRelation) - $emergencyPhone',
            ),
        ],
      ),
    );
  }
}

class _InfoChip extends StatelessWidget {
  final IconData icon;
  final String label;

  const _InfoChip({
    required this.icon,
    required this.label,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: AppColors.primary.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: AppColors.primary.withValues(alpha: 0.08),
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            icon,
            size: 14,
            color: AppColors.primary,
          ),
          const SizedBox(width: 6),
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: AppColors.primary,
              height: 1.2,
            ),
          ),
        ],
      ),
    );
  }
}

class _DetailRow extends StatelessWidget {
  final String text, label;

  const _DetailRow({
    required this.label,
    required this.text,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              color: AppColors.textMuted,
            ),
          ),
          const SizedBox(width: 6),
          Expanded(
            child: Text(
              text,
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w400,
                color: AppColors.textSecondary,
                height: 1.35,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _EmptyTenantState extends StatelessWidget {
  const _EmptyTenantState();

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
      decoration: BoxDecoration(
        color: AppColors.primaryLight.withValues(alpha: 0.35),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: AppColors.primary.withValues(alpha: 0.08),
        ),
      ),
      child: const Text(
        'Belum ada penghuni aktif.',
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: AppColors.textSecondary,
          height: 1.3,
        ),
      ),
    );
  }
}

class _LocalThumb extends StatelessWidget {
  final XFile file;
  const _LocalThumb({required this.file});

  @override
  Widget build(BuildContext context) {
    return FutureBuilder(
      future: file.readAsBytes(),
      builder: (ctx, snap) {
        if (snap.hasData) {
          return Image.memory(snap.data!,
              width: 100, height: 110, fit: BoxFit.cover);
        }
        return Container(
          width: 100,
          height: 110,
          color: AppColors.surface,
          child: const Icon(Icons.image_outlined, color: AppColors.textMuted),
        );
      },
    );
  }
}
