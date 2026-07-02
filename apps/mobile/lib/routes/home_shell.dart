import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../core/constants/app_colors.dart';
import '../core/storage/secure_storage.dart';
import '../features/auth/domain/entities/user_entity.dart';

class HomeShell extends StatefulWidget {
  final Widget child;
  const HomeShell({super.key, required this.child});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  String _role = 'owner';

  @override
  void initState() {
    super.initState();
    _loadRole();
  }

  Future<void> _loadRole() async {
    final data = await SecureStorage.getUser();
    if (data != null && mounted) {
      final user = UserEntity.fromJson(data);
      setState(() => _role = user.role);
    }
  }

  // --- Nav configs per role ---
  List<_NavItem> get _items {
    switch (_role) {
      case 'security':
        return const [
          _NavItem(Icons.home_outlined,   Icons.home_rounded,              'Beranda',  '/home'),
          _NavItem(Icons.person_add_alt_outlined, Icons.person_add_alt_rounded, 'Tamu', '/home/visitors'),
          _NavItem(Icons.inventory_2_outlined, Icons.inventory_2_rounded,  'Paket',    '/home/packages'),
          _NavItem(Icons.apartment_outlined, Icons.apartment_rounded,      'Properti', '/home/properties'),
          _NavItem(Icons.person_outline_rounded, Icons.person_rounded,     'Profil',   '/home/profile'),
        ];
      case 'tenant':
        return const [
          _NavItem(Icons.home_outlined,         Icons.home_rounded,        'Beranda',  '/home'),
          _NavItem(Icons.receipt_long_outlined,  Icons.receipt_long_rounded,'Tagihan',  '/home/invoices'),
          _NavItem(Icons.inventory_2_outlined,   Icons.inventory_2_rounded, 'Paket',    '/home/packages'),
          _NavItem(Icons.person_outline_rounded, Icons.person_rounded,      'Profil',   '/home/profile'),
        ];
      default: // owner
        return const [
          _NavItem(Icons.home_outlined,           Icons.home_rounded,          'Beranda',  '/home'),
          _NavItem(Icons.apartment_outlined,       Icons.apartment_rounded,     'Properti', '/home/properties'),
          _NavItem(Icons.people_outline_rounded,   Icons.people_rounded,        'Penghuni', '/home/tenants'),
          _NavItem(Icons.bar_chart_outlined,       Icons.bar_chart_rounded,     'Laporan',  '/home/reports'),
          _NavItem(Icons.person_outline_rounded,   Icons.person_rounded,        'Profil',   '/home/profile'),
        ];
    }
  }

  int _currentIndex(String loc) {
    final items = _items;
    for (int i = items.length - 1; i >= 0; i--) {
      if (loc.startsWith(items[i].path)) return i;
    }
    return 0;
  }

  @override
  Widget build(BuildContext context) {
    final loc = GoRouterState.of(context).matchedLocation;
    final items = _items;
    final index = _currentIndex(loc);

    return Scaffold(
      body: widget.child,
      bottomNavigationBar: Container(
        height: 58,
        decoration: BoxDecoration(
          color: AppColors.surfaceRaised,
          borderRadius: const BorderRadius.only(
            topLeft: Radius.circular(20), topRight: Radius.circular(20),
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.08),
              blurRadius: 24,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: ClipRRect(
          borderRadius: const BorderRadius.only(
            topLeft: Radius.circular(20), topRight: Radius.circular(20),
          ),
          child: BottomNavigationBar(
            currentIndex: index,
            selectedItemColor: AppColors.primary,
            unselectedItemColor: AppColors.textMuted,
            backgroundColor: AppColors.surfaceRaised,
            type: BottomNavigationBarType.fixed,
            selectedLabelStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
            unselectedLabelStyle: const TextStyle(fontSize: 11),
            onTap: (i) => context.go(items[i].path),
            items: items.map((item) => BottomNavigationBarItem(
              icon: Icon(item.icon),
              activeIcon: Icon(item.activeIcon),
              label: item.label,
            )).toList(),
          ),
        ),
      ),
    );
  }
}

class _NavItem {
  final IconData icon;
  final IconData activeIcon;
  final String label;
  final String path;
  const _NavItem(this.icon, this.activeIcon, this.label, this.path);
}
