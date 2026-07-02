import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/validators.dart';
import '../../../../shared/widgets/custom_button.dart';
import '../../../../shared/widgets/custom_text_field.dart';
import '../../../../shared/widgets/photo_gallery_widget.dart';

class PropertyFormPage extends StatefulWidget {
  final String? propertyId; // null = create, non-null = edit
  const PropertyFormPage({super.key, this.propertyId});

  @override
  State<PropertyFormPage> createState() => _PropertyFormPageState();
}

class _PropertyFormPageState extends State<PropertyFormPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _streetCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  final _provinceCtrl = TextEditingController();
  final _postalCtrl = TextEditingController();
  final _descCtrl = TextEditingController();

  // Edit mode: server-backed photos. Add mode: locally staged images.
  List<dynamic> _photos = [];
  final List<XFile> _localPhotos = [];

  bool _loading = false;
  bool _saving = false;
  String? _error;

  static const int _maxPhotos = 10;

  bool get _isEdit => widget.propertyId != null;

  @override
  void initState() {
    super.initState();
    if (_isEdit) _loadExisting();
  }

  Future<void> _loadExisting() async {
    setState(() => _loading = true);
    try {
      final res = await Future.wait([
        ApiClient.dio.get(ApiConstants.propertyById(widget.propertyId!)),
        ApiClient.dio
            .get('${ApiConstants.propertyById(widget.propertyId!)}/photos'),
      ]);
      final d = res[0].data['data'] as Map<String, dynamic>;
      _nameCtrl.text = d['name'] ?? '';
      _descCtrl.text = d['description'] ?? '';
      final addr = d['address'] as Map<String, dynamic>? ?? {};
      _streetCtrl.text = addr['street'] ?? '';
      _cityCtrl.text = addr['city'] ?? '';
      _provinceCtrl.text = addr['province'] ?? '';
      _postalCtrl.text = addr['postal_code'] ?? '';
      _photos = List<dynamic>.from(res[1].data['data'] ?? []);
    } catch (_) {
      setState(() => _error = 'Gagal memuat data properti.');
    } finally {
      setState(() => _loading = false);
    }
  }

  Future<void> _reloadPhotos() async {
    try {
      final res = await ApiClient.dio
          .get('${ApiConstants.propertyById(widget.propertyId!)}/photos');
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

  Future<void> _uploadLocalPhotos(String propertyId) async {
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
        '${ApiConstants.propertyById(propertyId)}/photos',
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
    final payload = {
      'name': _nameCtrl.text.trim(),
      'description':
          _descCtrl.text.trim().isEmpty ? null : _descCtrl.text.trim(),
      'address': {
        'street': _streetCtrl.text.trim(),
        'city': _cityCtrl.text.trim(),
        'province': _provinceCtrl.text.trim(),
        'postal_code': _postalCtrl.text.trim(),
      },
    };
    try {
      if (_isEdit) {
        await ApiClient.dio.patch(ApiConstants.propertyById(widget.propertyId!),
            data: payload);
      } else {
        final res =
            await ApiClient.dio.post(ApiConstants.properties, data: payload);
        final newId = res.data['data']?['_id'] as String?;
        // Upload staged photos to the freshly created property
        if (newId != null && _localPhotos.isNotEmpty) {
          await _uploadLocalPhotos(newId);
        }
      }
      if (mounted) context.pop(true);
    } on DioException catch (e) {
      final msg = e.response?.data?['error']?['message'] ??
          e.response?.data?['error']?['details']?.toString() ??
          'Gagal menyimpan properti. Silakan coba lagi.';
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
          _isEdit ? 'Edit Properti' : 'Tambah Properti',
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
                      label: 'Nama Properti / Kost',
                      hint: 'Kost Melati',
                      controller: _nameCtrl,
                      validator: (v) => Validators.required(v, 'Nama properti'),
                    ),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'Deskripsi (opsional)',
                        controller: _descCtrl,
                        maxLines: 3),
                    const SizedBox(height: 20),
                    const Text('Alamat',
                        style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textPrimary)),
                    const SizedBox(height: 12),
                    CustomTextField(
                      label: 'Jalan / RT RW',
                      hint: 'Jl. Mawar No. 5 RT 01/02',
                      controller: _streetCtrl,
                      validator: (v) => Validators.required(v, 'Alamat jalan'),
                    ),
                    const SizedBox(height: 12),
                    Row(children: [
                      Expanded(
                        child: CustomTextField(
                          label: 'Kota',
                          hint: 'Bandung',
                          controller: _cityCtrl,
                          validator: (v) => Validators.required(v, 'Kota'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: CustomTextField(
                          label: 'Kode Pos',
                          hint: '40123',
                          controller: _postalCtrl,
                          keyboardType: TextInputType.number,
                        ),
                      ),
                    ]),
                    const SizedBox(height: 12),
                    CustomTextField(
                        label: 'Provinsi',
                        hint: 'Jawa Barat',
                        controller: _provinceCtrl),

                    const SizedBox(height: 24),
                    // ── Foto Properti ──────────────────────────────────────
                    const Row(children: [
                      Icon(Icons.photo_library_outlined,
                          size: 18, color: AppColors.textSecondary),
                      SizedBox(width: 8),
                      Text('Foto Properti',
                          style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AppColors.textPrimary)),
                    ]),
                    const SizedBox(height: 4),
                    const Text(
                        'Kelola foto agar calon penghuni lebih mudah mengenali properti.',
                        style: TextStyle(
                            fontSize: 12, color: AppColors.textMuted)),
                    const SizedBox(height: 12),

                    if (_isEdit)
                      // Property exists → live upload/delete
                      PhotoGalleryWidget(
                        photos: _photos,
                        uploadUrl:
                            '${ApiConstants.propertyById(widget.propertyId!)}/photos',
                        deleteUrl: (photoId) =>
                            '${ApiConstants.propertyById(widget.propertyId!)}/photos/$photoId',
                        maxPhotos: _maxPhotos,
                        onChanged: _reloadPhotos,
                      )
                    else
                      // New property → stage locally, upload after create
                      _LocalPhotoStaging(
                        files: _localPhotos,
                        maxPhotos: _maxPhotos,
                        onAdd: _pickLocalPhotos,
                        onRemove: (i) =>
                            setState(() => _localPhotos.removeAt(i)),
                      ),

                    const SizedBox(height: 32),
                    CustomButton(
                      label: _isEdit ? 'Simpan Perubahan' : 'Buat Properti',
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

// ── Local staging gallery (for add mode, before property exists) ─────────────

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
                    child: Image.network(
                      files[i].path,
                      width: 100,
                      height: 110,
                      fit: BoxFit.cover,
                      errorBuilder: (_, __, ___) => _LocalThumb(file: files[i]),
                    ),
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
        const SizedBox(height: 4),
        const Text('Foto akan diunggah setelah properti dibuat.',
            style: TextStyle(fontSize: 11, color: AppColors.textMuted)),
      ],
    );
  }
}

// Fallback thumbnail using FutureBuilder for non-web (Image.network on path
// works on web; on mobile we read bytes).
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
          color: AppColors.textInverse,
          child: const Icon(Icons.image_outlined, color: AppColors.textMuted),
        );
      },
    );
  }
}
