import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/error_widget.dart';

class PropertyDetailPage extends StatefulWidget {
  final String propertyId;

  const PropertyDetailPage({
    super.key,
    required this.propertyId,
  });

  @override
  State<PropertyDetailPage> createState() => _PropertyDetailPageState();
}

class _PropertyDetailPageState extends State<PropertyDetailPage> {
  Map<String, dynamic>? _property;
  List<dynamic> _rooms = [];
  List<dynamic> _photos = [];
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
      final res = await Future.wait([
        ApiClient.dio.get(ApiConstants.propertyById(widget.propertyId)),
        ApiClient.dio.get(ApiConstants.rooms(widget.propertyId)),
        ApiClient.dio.get(
          '${ApiConstants.propertyById(widget.propertyId)}/photos',
        ),
      ]);

      if (!mounted) return;

      setState(() {
        _property = res[0].data['data'];
        _rooms = List<dynamic>.from(res[1].data['data'] ?? []);
        _photos = List<dynamic>.from(res[2].data['data'] ?? []);
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;

      setState(() {
        _error = 'Gagal memuat data properti.';
        _loading = false;
      });
    }
  }

  int get _occupiedRooms {
    return _rooms.where((r) => r['status'] != 'available').length;
  }

  int get _availableRooms {
    return _rooms.where((r) => r['status'] == 'available').length;
  }

  String get _propertyName {
    return _property?['name'] ?? 'Detail Properti';
  }

  String get _addressText {
    final address = [
      _property?['address']?['street'],
      _property?['address']?['city'],
    ].where((s) => s != null && s.toString().trim().isNotEmpty).join(', ');

    return address.isEmpty ? 'Alamat belum ditambahkan' : address;
  }

  String? _extractUrl(dynamic photo) {
    if (photo is Map) {
      final url = photo['url'] ??
          photo['image_url'] ??
          photo['photo_url'] ??
          photo['secure_url'];
      return url?.toString();
    }
    return null;
  }

  List<String> get _photoUrls => _photos
      .map(_extractUrl)
      .whereType<String>()
      .where((u) => u.isNotEmpty)
      .toList();

  @override
  Widget build(BuildContext context) {
    final totalRooms = (_property?['total_rooms'] ?? _rooms.length) as num;
    final isActive = _property?['is_active'] == true;

    return Scaffold(
      backgroundColor: AppColors.background,
      body: _loading
          ? const Center(
              child: CircularProgressIndicator(
                color: AppColors.primary,
              ),
            )
          : _error != null
              ? AppErrorWidget(
                  message: _error!,
                  onRetry: _load,
                )
              : RefreshIndicator(
                  onRefresh: _load,
                  color: AppColors.primary,
                  child: CustomScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    slivers: [
                      SliverToBoxAdapter(
                        child: _PropertyHeroSection(
                          propertyName: _propertyName,
                          address: _addressText,
                          photoUrls: _photoUrls,
                          isActive: isActive,
                          onBack: () => context.pop(),
                          onEdit: () => context
                              .push(
                                '/home/properties/${widget.propertyId}/edit',
                              )
                              .then((_) => _load()),
                        ),
                      ),
                      SliverToBoxAdapter(
                        child: Padding(
                          padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              _PropertySummaryCard(
                                propertyName: _propertyName,
                                address: _addressText,
                                isActive: isActive,
                                totalRooms: totalRooms,
                                occupiedRooms: _occupiedRooms,
                                availableRooms: _availableRooms,
                              ),
                              const SizedBox(height: 16),
                              Row(
                                children: [
                                  const Expanded(
                                    child: _SectionHeader(
                                      title: 'Daftar Kamar',
                                      subtitle:
                                          'Pantau status, harga, detail kamar',
                                      icon: Icons.meeting_room_outlined,
                                    ),
                                  ),
                                  TextButton.icon(
                                    style: TextButton.styleFrom(
                                      foregroundColor: AppColors.primary,
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 12,
                                        vertical: 9,
                                      ),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(14),
                                      ),
                                    ),
                                    onPressed: () => context
                                        .push(
                                          '/home/properties/${widget.propertyId}/rooms/new',
                                        )
                                        .then((_) => _load()),
                                    icon: const Icon(
                                      Icons.add_rounded,
                                      size: 18,
                                    ),
                                    label: const Text(
                                      'Tambah',
                                      style: TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 14),
                              if (_rooms.isEmpty)
                                _EmptyRoomCard(
                                  onTap: () => context
                                      .push(
                                        '/home/properties/${widget.propertyId}/rooms/new',
                                      )
                                      .then((_) => _load()),
                                )
                              else
                                GridView.builder(
                                  shrinkWrap: true,
                                  padding: EdgeInsets.zero,
                                  physics: const NeverScrollableScrollPhysics(),
                                  gridDelegate:
                                      const SliverGridDelegateWithFixedCrossAxisCount(
                                    crossAxisCount: 2,
                                    crossAxisSpacing: 12,
                                    mainAxisSpacing: 12,
                                    childAspectRatio: 1.12,
                                  ),
                                  itemCount: _rooms.length,
                                  itemBuilder: (_, i) {
                                    final room = _rooms[i];

                                    return _RoomManagementCard(
                                      room: room,
                                      onTap: () => context
                                          .push(
                                            '/home/properties/${widget.propertyId}/rooms/${room['_id']}/edit',
                                          )
                                          .then((_) => _load()),
                                    );
                                  },
                                ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
    );
  }
}

class _PropertyHeroSection extends StatefulWidget {
  final String propertyName;
  final String address;
  final List<String> photoUrls;
  final bool isActive;
  final VoidCallback onBack;
  final VoidCallback onEdit;

  const _PropertyHeroSection({
    required this.propertyName,
    required this.address,
    required this.photoUrls,
    required this.isActive,
    required this.onBack,
    required this.onEdit,
  });

  @override
  State<_PropertyHeroSection> createState() => _PropertyHeroSectionState();
}

class _PropertyHeroSectionState extends State<_PropertyHeroSection> {
  final PageController _pageCtrl = PageController();
  int _current = 0;

  @override
  void dispose() {
    _pageCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.of(context).padding.top;
    final urls = widget.photoUrls;
    final hasMultiple = urls.length > 1;

    return SizedBox(
      height: 300,
      child: Stack(
        fit: StackFit.expand,
        children: [
          // ── Background: carousel if >1 photo, single image if 1, fallback if 0
          if (urls.isEmpty)
            const _HeroFallback()
          else
            PageView.builder(
              controller: _pageCtrl,
              itemCount: urls.length,
              onPageChanged: (i) => setState(() => _current = i),
              itemBuilder: (_, i) => Image.network(
                urls[i],
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => const _HeroFallback(),
                loadingBuilder: (ctx, child, progress) => progress == null
                    ? child
                    : const _HeroFallback(),
              ),
            ),
          // Gradient overlay must NOT absorb swipe gestures → IgnorePointer
          IgnorePointer(
            child: Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    Colors.black.withValues(alpha: 0.58),
                    Colors.black.withValues(alpha: 0.12),
                    Colors.black.withValues(alpha: 0.70),
                  ],
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                ),
              ),
            ),
          ),
          Positioned(
            top: top + 10,
            left: 12,
            right: 12,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                _HeroIconButton(
                  icon: Icons.chevron_left_rounded,
                  onTap: widget.onBack,
                ),
                _HeroIconButton(
                  icon: Icons.edit_outlined,
                  onTap: widget.onEdit,
                ),
              ],
            ),
          ),
          Positioned(
            left: 16,
            right: 16,
            bottom: 24,
            child: IgnorePointer(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (hasMultiple) ...[
                  Row(
                    children: List.generate(urls.length, (i) {
                      final active = i == _current;
                      return AnimatedContainer(
                        duration: const Duration(milliseconds: 250),
                        margin: const EdgeInsets.only(right: 5),
                        height: 6,
                        width: active ? 20 : 6,
                        decoration: BoxDecoration(
                          color: active ? Colors.white : Colors.white.withValues(alpha: 0.5),
                          borderRadius: BorderRadius.circular(999),
                        ),
                      );
                    }),
                  ),
                  const SizedBox(height: 12),
                ],
                Text(
                  widget.propertyName,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 28,
                    height: 1.08,
                    fontWeight: FontWeight.w700,
                    letterSpacing: -0.8,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 9),
                Row(
                  children: [
                    const Icon(
                      Icons.location_on_outlined,
                      size: 16,
                      color: Colors.white70,
                    ),
                    const SizedBox(width: 5),
                    Expanded(
                      child: Text(
                        widget.address,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 13,
                          height: 1.3,
                          fontWeight: FontWeight.w500,
                          color: Colors.white70,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
            ),
          ),
        ],
      ),
    );
  }
}

class _HeroFallback extends StatelessWidget {
  const _HeroFallback();

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            AppColors.primary,
            AppColors.primary.withValues(alpha: 0.72),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Align(
        alignment: Alignment.center,
        child: Icon(
          Icons.apartment_rounded,
          size: 96,
          color: Colors.white.withValues(alpha: 0.20),
        ),
      ),
    );
  }
}

class _HeroIconButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback onTap;

  const _HeroIconButton({
    required this.icon,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.black.withValues(alpha: 0.24),
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Container(
          height: 42,
          width: 42,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            border: Border.all(
              color: Colors.white.withValues(alpha: 0.18),
            ),
          ),
          child: Icon(
            icon,
            size: 24,
            color: Colors.white,
          ),
        ),
      ),
    );
  }
}

class _PropertySummaryCard extends StatelessWidget {
  final String propertyName;
  final String address;
  final bool isActive;
  final num totalRooms;
  final int occupiedRooms;
  final int availableRooms;

  const _PropertySummaryCard({
    required this.propertyName,
    required this.address,
    required this.isActive,
    required this.totalRooms,
    required this.occupiedRooms,
    required this.availableRooms,
  });

  @override
  Widget build(BuildContext context) {
    final occupancyRate = totalRooms > 0
        ? (occupiedRooms / totalRooms).clamp(0.0, 1.0).toDouble()
        : 0.0;

    return Column(
      children: [
        Row(
          children: [
            Expanded(
              child: _SummaryMetric(
                label: 'Kamar',
                value: '${totalRooms.toInt()}',
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _SummaryMetric(
                label: 'Terisi',
                value: '$occupiedRooms',
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _SummaryMetric(
                label: 'Tersedia',
                value: '$availableRooms',
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text(
              'Tingkat hunian',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppColors.textSecondary,
              ),
            ),
            Text(
              '${(occupancyRate * 100).toStringAsFixed(0)}%',
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppColors.primary,
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        ClipRRect(
          borderRadius: BorderRadius.circular(999),
          child: LinearProgressIndicator(
            value: occupancyRate,
            minHeight: 8,
            backgroundColor: AppColors.border,
            valueColor: const AlwaysStoppedAnimation(AppColors.primary),
          ),
        ),
        const SizedBox(height: 14),
      ],
    );
  }
}

class _SummaryMetric extends StatelessWidget {
  final String label;
  final String value;

  const _SummaryMetric({
    required this.label,
    required this.value,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: 10,
        vertical: 11,
      ),
      decoration: BoxDecoration(
        color: AppColors.background,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppColors.border.withValues(alpha: 0.65),
        ),
      ),
      child: Column(
        children: [
          Text(
            value,
            style: const TextStyle(
              fontSize: 18,
              height: 1,
              fontWeight: FontWeight.w600,
              letterSpacing: -0.3,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              height: 1,
              fontWeight: FontWeight.w500,
              color: AppColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final String subtitle;
  final IconData icon;

  const _SectionHeader({
    required this.title,
    required this.subtitle,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          height: 34,
          width: 34,
          decoration: BoxDecoration(
            color: AppColors.primaryLight,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Icon(
            icon,
            size: 18,
            color: AppColors.primary,
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontSize: 14,
                  height: 1.15,
                  fontWeight: FontWeight.w600,
                  letterSpacing: -0.35,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 3),
              Text(
                subtitle,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 12,
                  height: 1.3,
                  fontWeight: FontWeight.w500,
                  color: AppColors.textMuted,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _RoomManagementCard extends StatelessWidget {
  final Map<String, dynamic> room;
  final VoidCallback onTap;

  const _RoomManagementCard({
    required this.room,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final status = room['status'] ?? 'available';
    final tone = _statusTone(status);

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(20),
        child: Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.textInverse,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: AppColors.border.withValues(alpha: 0.85),
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.035),
                blurRadius: 14,
                offset: const Offset(0, 5),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    height: 38,
                    width: 38,
                    decoration: BoxDecoration(
                      color: tone.$3,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Icon(
                      Icons.door_front_door_outlined,
                      size: 20,
                      color: tone.$2,
                    ),
                  ),
                  const Spacer(),
                  _RoomStatusBadge(status: status),
                ],
              ),
              const Spacer(),
              Text(
                room['room_number'] ?? 'Kamar',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 20,
                  height: 1.1,
                  fontWeight: FontWeight.w700,
                  letterSpacing: -0.4,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                CurrencyFormatter.format(room['price'] ?? 0),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 13.5,
                  height: 1.2,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 3),
              Row(
                children: [
                  Text(
                    'per ${room['payment_scheme'] ?? 'bulan'}',
                    style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w500,
                      color: AppColors.textMuted,
                    ),
                  ),
                  const Spacer(),
                  const Icon(
                    Icons.chevron_right_rounded,
                    size: 18,
                    color: AppColors.textMuted,
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  static (String, Color, Color) _statusTone(String status) {
    const map = <String, (String, Color, Color)>{
      'available': ('Tersedia', AppColors.success, AppColors.successBg),
      'occupied': ('Terisi', AppColors.info, AppColors.infoBg),
      'full': ('Penuh', AppColors.danger, AppColors.dangerBg),
      'maintenance': ('Maint.', AppColors.warning, AppColors.warningBg),
    };

    return map[status] ??
        ('Other', AppColors.textSecondary, AppColors.background);
  }
}

class _RoomStatusBadge extends StatelessWidget {
  final String status;

  const _RoomStatusBadge({
    required this.status,
  });

  @override
  Widget build(BuildContext context) {
    final tone = _statusTone(status);

    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: 8,
        vertical: 5,
      ),
      decoration: BoxDecoration(
        color: tone.$3,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        tone.$1,
        style: TextStyle(
          fontSize: 10.5,
          height: 1,
          fontWeight: FontWeight.w800,
          color: tone.$2,
        ),
      ),
    );
  }

  static (String, Color, Color) _statusTone(String status) {
    const map = <String, (String, Color, Color)>{
      'available': ('Tersedia', AppColors.success, AppColors.successBg),
      'occupied': ('Terisi', AppColors.info, AppColors.infoBg),
      'full': ('Penuh', AppColors.danger, AppColors.dangerBg),
      'maintenance': ('Maint.', AppColors.warning, AppColors.warningBg),
    };

    return map[status] ??
        ('Other', AppColors.textSecondary, AppColors.background);
  }
}

class _EmptyRoomCard extends StatelessWidget {
  final VoidCallback onTap;

  const _EmptyRoomCard({
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(
        horizontal: 20,
        vertical: 30,
      ),
      decoration: BoxDecoration(
        color: AppColors.textInverse,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(
          color: AppColors.border.withValues(alpha: 0.90),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.03),
            blurRadius: 14,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        children: [
          Container(
            height: 58,
            width: 58,
            decoration: BoxDecoration(
              color: AppColors.primaryLight,
              borderRadius: BorderRadius.circular(20),
            ),
            child: const Icon(
              Icons.door_back_door_outlined,
              size: 30,
              color: AppColors.primary,
            ),
          ),
          const SizedBox(height: 14),
          const Text(
            'Belum ada kamar',
            style: TextStyle(
              fontSize: 16,
              height: 1.2,
              fontWeight: FontWeight.w500,
              letterSpacing: -0.25,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 6),
          const Text(
            'Tambahkan kamar pertama agar properti ini bisa mulai dikelola.',
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 12.5,
              height: 1.4,
              fontWeight: FontWeight.w500,
              color: AppColors.textMuted,
            ),
          ),
          const SizedBox(height: 18),
          FilledButton.icon(
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.primary,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(
                horizontal: 18,
                vertical: 12,
              ),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(15),
              ),
            ),
            onPressed: onTap,
            icon: const Icon(
              Icons.add_rounded,
              size: 18,
            ),
            label: const Text(
              'Tambah Kamar',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
