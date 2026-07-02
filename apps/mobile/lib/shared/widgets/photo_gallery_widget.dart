import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:image_picker/image_picker.dart';
import '../../core/constants/app_colors.dart';
import '../../core/network/api_client.dart';

/// Reusable photo gallery with upload & delete.
/// [uploadUrl]  — endpoint to POST the new photo (multipart field: 'photo')
/// [deleteUrl]  — function that returns the DELETE endpoint for a given photo
/// [maxPhotos]  — maximum number of photos allowed
class PhotoGalleryWidget extends StatefulWidget {
  final List<dynamic> photos;
  final String uploadUrl;
  final String Function(String photoId) deleteUrl;
  final int maxPhotos;
  final VoidCallback
      onChanged; // called after upload/delete so parent can reload

  const PhotoGalleryWidget({
    super.key,
    required this.photos,
    required this.uploadUrl,
    required this.deleteUrl,
    required this.onChanged,
    this.maxPhotos = 10,
  });

  @override
  State<PhotoGalleryWidget> createState() => _PhotoGalleryWidgetState();
}

class _PhotoGalleryWidgetState extends State<PhotoGalleryWidget> {
  bool _uploading = false;
  String? _error;

  Future<void> _pickAndUpload() async {
    final remaining = widget.maxPhotos - widget.photos.length;
    if (remaining <= 0) {
      setState(() => _error = 'Batas maksimal ${widget.maxPhotos} foto sudah tercapai.');
      return;
    }

    final picker = ImagePicker();
    final List<XFile> picked = await picker.pickMultiImage(
      imageQuality: 85,
      maxWidth: 1920,
    );
    if (picked.isEmpty) return;

    // Hanya unggah sebanyak slot yang tersisa
    final files = picked.length > remaining ? picked.sublist(0, remaining) : picked;

    setState(() {
      _uploading = true;
      _error = null;
    });

    int success = 0;
    String? firstError;

    for (final file in files) {
      try {
        final bytes = await file.readAsBytes();
        final formData = FormData.fromMap({
          'photo': MultipartFile.fromBytes(
            bytes,
            filename: file.name,
            contentType: DioMediaType.parse(_mimeType(file.name)),
          ),
        });
        // Paksa content-type multipart — default Dio adalah application/json
        // yang membuat backend menolak file (penyebab upload kamar gagal).
        await ApiClient.dio.post(
          widget.uploadUrl,
          data: formData,
          options: Options(contentType: 'multipart/form-data'),
        );
        success++;
      } on DioException catch (e) {
        firstError ??=
            e.response?.data?['error']?['message'] ?? 'Gagal mengunggah foto.';
      } catch (_) {
        firstError ??= 'Terjadi kesalahan saat upload.';
      }
    }

    widget.onChanged();

    if (mounted) {
      setState(() {
        _uploading = false;
        _error = firstError;
      });
      if (success > 0) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('$success foto berhasil diunggah.'),
            backgroundColor: AppColors.success,
          ),
        );
      }
      if (picked.length > remaining) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Hanya $remaining foto diunggah — batas maksimal ${widget.maxPhotos}.'),
          ),
        );
      }
    }
  }

  Future<void> _delete(String photoId) async {
    final confirmed = await showDialog<bool>(
      context: context,
      useRootNavigator: true,
      builder: (dialogCtx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Hapus Foto?',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
        content: const Text('Foto akan dihapus permanen.',
            style: TextStyle(fontSize: 14, color: AppColors.textSecondary)),
        actions: [
          TextButton(
              onPressed: () => Navigator.of(dialogCtx).pop(false),
              child: const Text('Batal',
                  style: TextStyle(color: AppColors.textMuted))),
          TextButton(
              onPressed: () => Navigator.of(dialogCtx).pop(true),
              child: const Text('Hapus',
                  style: TextStyle(
                      color: AppColors.danger, fontWeight: FontWeight.w600))),
        ],
      ),
    );
    if (confirmed != true) return;

    try {
      await ApiClient.dio.delete(widget.deleteUrl(photoId));
      widget.onChanged();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text('Foto berhasil dihapus.'),
              backgroundColor: AppColors.success),
        );
      }
    } on DioException catch (e) {
      if (mounted) {
        setState(() => _error =
            e.response?.data?['error']?['message'] ?? 'Gagal menghapus foto.');
      }
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Terjadi kesalahan saat menghapus foto.');
      }
    }
  }

  String _mimeType(String filename) {
    final ext = filename.split('.').last.toLowerCase();
    switch (ext) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'webp':
        return 'image/webp';
      default:
        return 'image/jpeg';
    }
  }

  @override
  Widget build(BuildContext context) {
    final canAdd = widget.photos.length < widget.maxPhotos;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Foto (${widget.photos.length}/${widget.maxPhotos})',
              style: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: AppColors.textPrimary,
              ),
            ),
          ],
        ),
        if (_error != null) ...[
          const SizedBox(height: 8),
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
                color: AppColors.dangerBg,
                borderRadius: BorderRadius.circular(8)),
            child: Row(children: [
              const Icon(Icons.warning_amber_rounded,
                  size: 14, color: AppColors.danger),
              const SizedBox(width: 6),
              Expanded(
                  child: Text(_error!,
                      style: const TextStyle(
                          fontSize: 12, color: AppColors.danger))),
              GestureDetector(
                  onTap: () => setState(() => _error = null),
                  child: const Icon(Icons.close,
                      size: 14, color: AppColors.danger)),
            ]),
          ),
        ],
        const SizedBox(height: 10),
        if (widget.photos.isEmpty && !_uploading)
          GestureDetector(
            onTap: canAdd ? _pickAndUpload : null,
            child: Container(
              height: 100,
              width: double.infinity,
              decoration: BoxDecoration(
                color: AppColors.textInverse,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                    color: AppColors.border, style: BorderStyle.solid),
              ),
              child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.add_photo_alternate_outlined,
                        size: 28,
                        color:
                            canAdd ? AppColors.primary : AppColors.textMuted),
                    const SizedBox(height: 6),
                    Text(
                        canAdd
                            ? 'Tap untuk tambah foto'
                            : 'Batas foto tercapai',
                        style: TextStyle(
                            fontSize: 12,
                            color: canAdd
                                ? AppColors.primary
                                : AppColors.textMuted)),
                  ]),
            ),
          )
        else
          SizedBox(
            height: 110,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: widget.photos.length + (canAdd ? 1 : 0),
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (_, i) {
                // Last item = add button
                if (i == widget.photos.length) {
                  return GestureDetector(
                    onTap: _uploading ? null : _pickAndUpload,
                    child: Container(
                      width: 100,
                      height: 110,
                      decoration: BoxDecoration(
                        color: AppColors.surface,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: AppColors.border),
                      ),
                      child: _uploading
                          ? const Center(
                              child: SizedBox(
                                  width: 20,
                                  height: 20,
                                  child: CircularProgressIndicator(
                                      strokeWidth: 2,
                                      color: AppColors.primary)))
                          : const Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                  Icon(Icons.add_photo_alternate_outlined,
                                      size: 22, color: AppColors.primary),
                                  SizedBox(height: 4),
                                  Text('Tambah',
                                      style: TextStyle(
                                          fontSize: 11,
                                          color: AppColors.primary,
                                          fontWeight: FontWeight.w500)),
                                ]),
                    ),
                  );
                }

                final photo = widget.photos[i];
                final photoId = photo['_id'] as String? ?? '';
                final url = photo['url'] as String? ?? '';

                return Stack(
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(10),
                      child: Image.network(
                        url,
                        width: 100,
                        height: 110,
                        fit: BoxFit.cover,
                        errorBuilder: (_, __, ___) => Container(
                            width: 100,
                            height: 110,
                            color: AppColors.surface,
                            child: const Icon(Icons.broken_image_outlined,
                                color: AppColors.textMuted)),
                      ),
                    ),
                    Positioned(
                      top: 4,
                      right: 4,
                      child: GestureDetector(
                        onTap: () => _delete(photoId),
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
                );
              },
            ),
          ),
      ],
    );
  }
}
