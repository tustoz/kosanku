import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../shared/widgets/status_badge.dart';
import '../../../../shared/widgets/empty_state_widget.dart';
import '../../../../shared/widgets/error_widget.dart';

class PropertyListPage extends StatefulWidget {
  const PropertyListPage({super.key});

  @override
  State<PropertyListPage> createState() => _PropertyListPageState();
}

class _PropertyListPageState extends State<PropertyListPage> {
  List<dynamic> _properties = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final res = await ApiClient.dio.get(
        ApiConstants.properties,
        queryParameters: {'limit': 50},
      );

      final rawProperties = List<dynamic>.from(res.data['data'] ?? []);

      final enrichedProperties = await Future.wait(
        rawProperties.map((raw) async {
          final property = Map<String, dynamic>.from(raw as Map);
          final propertyId = property['_id']?.toString();

          if (propertyId == null || propertyId.isEmpty) {
            return property;
          }

          try {
            final detailRes = await Future.wait([
              ApiClient.dio.get(ApiConstants.rooms(propertyId)),
              ApiClient.dio.get(
                '${ApiConstants.propertyById(propertyId)}/photos',
              ),
            ]);

            property['_rooms'] = List<dynamic>.from(
              detailRes[0].data['data'] ?? [],
            );

            property['_photos'] = List<dynamic>.from(
              detailRes[1].data['data'] ?? [],
            );
          } catch (_) {
            property['_rooms'] = <dynamic>[];
            property['_photos'] = <dynamic>[];
          }

          return property;
        }),
      );

      if (!mounted) return;

      setState(() {
        _properties = enrichedProperties;
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;

      setState(() {
        _error = 'Gagal memuat properti.';
        _loading = false;
      });
    }
  }

  int _asInt(dynamic value) {
    if (value is int) return value;
    if (value is num) return value.toInt();
    if (value is String) return int.tryParse(value) ?? 0;
    return 0;
  }

  List<dynamic> _roomsOf(Map<String, dynamic> property) {
    return List<dynamic>.from(
      property['_rooms'] ?? property['rooms'] ?? [],
    );
  }

  int _totalRoomsOf(Map<String, dynamic> property) {
    final rooms = _roomsOf(property);
    final totalRooms = _asInt(property['total_rooms']);

    if (totalRooms > 0) return totalRooms;
    return rooms.length;
  }

  int _occupiedRoomsOf(Map<String, dynamic> property) {
    final rooms = _roomsOf(property);

    if (rooms.isNotEmpty) {
      return rooms.where((room) {
        if (room is! Map) return false;
        return room['status'] != 'available';
      }).length;
    }

    return _asInt(
      property['occupied_rooms'] ??
          property['occupiedRooms'] ??
          property['filled_rooms'] ??
          property['filledRooms'],
    );
  }

  String? _extractUrl(dynamic photo) {
    if (photo is Map) {
      final url = photo['url'] ??
          photo['image_url'] ??
          photo['photo_url'] ??
          photo['secure_url'];

      final text = url?.toString().trim();
      return text == null || text.isEmpty ? null : text;
    }

    final text = photo?.toString().trim();
    return text == null || text.isEmpty ? null : text;
  }

  String? _propertyImageUrl(Map<String, dynamic> property) {
    final photos = List<dynamic>.from(
      property['_photos'] ?? property['photos'] ?? [],
    );

    for (final photo in photos) {
      final url = _extractUrl(photo);
      if (url != null) return url;
    }

    final directUrl = property['image_url'] ??
        property['photo_url'] ??
        property['cover_url'] ??
        property['thumbnail_url'];

    final text = directUrl?.toString().trim();
    return text == null || text.isEmpty ? null : text;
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
          'Properti Saya',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w600,
            color: AppColors.textPrimary,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.add, color: AppColors.primary),
            tooltip: 'Tambah Properti',
            onPressed: () =>
                context.push('/home/properties/new').then((_) => _load()),
          ),
        ],
      ),
      body: _loading
          ? const Center(
              child: CircularProgressIndicator(
                color: AppColors.primary,
              ),
            )
          : _error != null
              ? AppErrorWidget(message: _error!, onRetry: _load)
              : _properties.isEmpty
                  ? EmptyStateWidget(
                      icon: Icons.apartment_outlined,
                      title: 'Belum ada properti',
                      description: 'Tambahkan properti kost pertama Anda.',
                      action: GestureDetector(
                        onTap: () => context
                            .push('/home/properties/new')
                            .then((_) => _load()),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 20,
                            vertical: 10,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.primary,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: const Text(
                            '+ Tambah Properti',
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    )
                  : RefreshIndicator(
                      onRefresh: _load,
                      color: AppColors.primary,
                      child: ListView.separated(
                          padding: const EdgeInsets.all(16),
                          itemCount: _properties.length,
                          separatorBuilder: (_, __) =>
                              const SizedBox(height: 12),
                          itemBuilder: (context, i) {
                            final p = Map<String, dynamic>.from(
                                _properties[i] as Map);

                            final totalRooms = _totalRoomsOf(p);
                            final occupiedRooms = _occupiedRoomsOf(p);
                            final occupancyRate = totalRooms > 0
                                ? (occupiedRooms / totalRooms)
                                    .clamp(0.0, 1.0)
                                    .toDouble()
                                : 0.0;
                            final occupancyPercent =
                                (occupancyRate * 100).round();
                            final imageUrl = _propertyImageUrl(p);

                            return GestureDetector(
                              onTap: () =>
                                  context.push('/home/properties/${p['_id']}'),
                              child: Container(
                                height: 132,
                                decoration: BoxDecoration(
                                  color: AppColors.textInverse,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(
                                    color: AppColors.border,
                                  ),
                                  boxShadow: [
                                    BoxShadow(
                                      color:
                                          Colors.black.withValues(alpha: 0.05),
                                      blurRadius: 8,
                                      offset: const Offset(0, 4),
                                    ),
                                  ],
                                ),
                                clipBehavior: Clip.antiAlias,
                                child: Row(
                                  children: [
                                    _propertyThumbnail(imageUrl),
                                    Expanded(
                                      child: Padding(
                                        padding: const EdgeInsets.all(12),
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            Row(
                                              crossAxisAlignment:
                                                  CrossAxisAlignment.start,
                                              children: [
                                                Expanded(
                                                  child: Text(
                                                    p['name'] ?? '',
                                                    maxLines: 1,
                                                    overflow:
                                                        TextOverflow.ellipsis,
                                                    style: const TextStyle(
                                                      fontSize: 15,
                                                      fontWeight:
                                                          FontWeight.w600,
                                                      color:
                                                          AppColors.textPrimary,
                                                    ),
                                                  ),
                                                ),
                                                const SizedBox(width: 8),
                                                p['is_active'] == true
                                                    ? StatusBadge.success(
                                                        'Aktif')
                                                    : StatusBadge.neutral(
                                                        'Nonaktif'),
                                              ],
                                            ),
                                            Row(
                                              children: [
                                                _statPill('$totalRooms kamar'),
                                                const SizedBox(width: 6),
                                                _statPill(
                                                    '$occupiedRooms terisi'),
                                              ],
                                            ),
                                            if (p['address']?['city'] !=
                                                null) ...[
                                              const SizedBox(height: 4),
                                              Row(
                                                children: [
                                                  const Icon(
                                                    Icons.location_on_outlined,
                                                    size: 12,
                                                    color: AppColors.textMuted,
                                                  ),
                                                  const SizedBox(width: 2),
                                                  Expanded(
                                                    child: Text(
                                                      '${p['address']['city']}',
                                                      maxLines: 1,
                                                      overflow:
                                                          TextOverflow.ellipsis,
                                                      style: const TextStyle(
                                                        fontSize: 12,
                                                        color:
                                                            AppColors.textMuted,
                                                      ),
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ],
                                            const Spacer(),
                                            _occupancyBar(
                                              occupancyRate: occupancyRate,
                                              occupancyPercent:
                                                  occupancyPercent,
                                            ),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          }),
                    ),
    );
  }

  Widget _statPill(String label) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
        decoration: BoxDecoration(
          color: AppColors.textInverse,
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: AppColors.border),
        ),
        child: Text(
          label,
          style: const TextStyle(
            fontSize: 11,
            color: AppColors.textSecondary,
            fontWeight: FontWeight.w500,
          ),
        ),
      );

  Widget _propertyThumbnail(String? imageUrl) {
    return SizedBox(
      width: 112,
      height: double.infinity,
      child: imageUrl == null
          ? Container(
              color: AppColors.primaryLight,
              child: const Icon(
                Icons.apartment_rounded,
                size: 36,
                color: AppColors.primary,
              ),
            )
          : Image.network(
              imageUrl,
              fit: BoxFit.cover,
              errorBuilder: (_, __, ___) {
                return Container(
                  color: AppColors.primaryLight,
                  child: const Icon(
                    Icons.apartment_rounded,
                    size: 36,
                    color: AppColors.primary,
                  ),
                );
              },
              loadingBuilder: (context, child, progress) {
                if (progress == null) return child;

                return Container(
                  color: AppColors.primaryLight,
                  child: const Center(
                    child: SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: AppColors.primary,
                      ),
                    ),
                  ),
                );
              },
            ),
    );
  }

  Widget _occupancyBar({
    required double occupancyRate,
    required int occupancyPercent,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            const Expanded(
              child: Text(
                'Tingkat hunian',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w500,
                  color: AppColors.textMuted,
                ),
              ),
            ),
            Text(
              '$occupancyPercent%',
              style: const TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                color: AppColors.primary,
              ),
            ),
          ],
        ),
        const SizedBox(height: 5),
        ClipRRect(
          borderRadius: BorderRadius.circular(999),
          child: LinearProgressIndicator(
            value: occupancyRate,
            minHeight: 6,
            backgroundColor: AppColors.border,
            valueColor: const AlwaysStoppedAnimation(
              AppColors.primary,
            ),
          ),
        ),
      ],
    );
  }
}
