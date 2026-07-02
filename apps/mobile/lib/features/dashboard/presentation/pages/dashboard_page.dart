import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../core/storage/secure_storage.dart';
import '../../../../features/auth/domain/entities/user_entity.dart';

class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});
  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage>
    with SingleTickerProviderStateMixin {
  Map<String, dynamic>? _stats;
  Map<String, dynamic>? _subscription;
  UserEntity? _user;
  bool _loading = true;
  late AnimationController _animCtrl;
  late Animation<double> _fadeAnim;

  @override
  void initState() {
    super.initState();
    _animCtrl = AnimationController(
        vsync: this, duration: const Duration(milliseconds: 450));
    _fadeAnim = CurvedAnimation(parent: _animCtrl, curve: Curves.easeOut);
    _loadData();
  }

  @override
  void dispose() {
    _animCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() => _loading = true);
    try {
      final userData = await SecureStorage.getUser();
      if (userData != null && mounted) {
        setState(() => _user = UserEntity.fromJson(userData));
      }
      final res = await ApiClient.dio.get(ApiConstants.dashboardOwner);
      if (mounted) {
        setState(() {
          _stats = res.data['data'];
          _loading = false;
        });
        _animCtrl.forward(from: 0);
      }
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
    // Status langganan (untuk banner peringatan trial/suspend). Tidak memblok dashboard.
    try {
      final subRes = await ApiClient.dio.get(ApiConstants.subscriptionMe);
      if (mounted) setState(() => _subscription = subRes.data['data']);
    } catch (_) {}
  }

  void _go(String key) {
    const routes = {
      'checkin': '/home/tenants/checkin',
      'invoice': '/home/invoices',
      'expense': '/home/expenses/new',
      'report': '/home/reports',
      'visitor': '/home/visitors/new',
      'package': '/home/packages/new',
      'property': '/home/properties',
      'broadcast': '/home/notifications',
    };
    if (routes.containsKey(key)) context.push(routes[key]!);
  }

  @override
  Widget build(BuildContext context) {
    final s = _stats ?? {};
    final name = _user?.fullName.split(' ').first ?? 'Owner';
    final totalRooms = (s['total_rooms'] ?? 0) as num;
    final occupied = (s['occupied_rooms'] ?? 0) as num;
    final available = (s['available_rooms'] ?? 0) as num;
    final income = (s['monthly_income'] ?? 0) as num;
    final expense = (s['monthly_expense'] ?? 0) as num;
    final net = income - expense;
    final overdue = (s['overdue_invoices'] ?? 0) as num;
    final pending = (s['pending_invoices'] ?? 0) as num;
    final rate = totalRooms > 0 ? (occupied / totalRooms).toDouble() : 0.0;

    return Scaffold(
      backgroundColor: const Color(0xFFF4F4F5),
      body: RefreshIndicator(
        onRefresh: _loadData,
        color: AppColors.primary,
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
            // ── Orange Header + Search ──────────────────────────────────
            SliverToBoxAdapter(
              child: _Header(
                name: name,
                hasAlert: overdue > 0,
                onNotif: () => context.push('/home/notifications'),
              ),
            ),

            if (_loading)
              const SliverFillRemaining(
                hasScrollBody: false,
                child: Center(
                    child: CircularProgressIndicator(color: AppColors.primary)),
              )
            else
              SliverToBoxAdapter(
                child: FadeTransition(
                  opacity: _fadeAnim,
                  child: Column(
                    children: [
                      const SizedBox(height: 16),
                      if (_SubscriptionBanner.shouldShow(_subscription))
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          child: Column(
                            children: [
                              _SubscriptionBanner(
                                subscription: _subscription!,
                                onTap: () => context
                                    .push('/home/subscription')
                                    .then((_) => _loadData()),
                              ),
                              const SizedBox(height: 16),
                            ],
                          ),
                        ),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        child: _BalanceCard(
                          income: income,
                          expense: expense,
                          net: net,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        child: _OccupancyCard(
                          total: totalRooms.toInt(),
                          occupied: occupied.toInt(),
                          available: available.toInt(),
                          rate: rate,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        child: _QuickActionsPanel(onTap: _go),
                      ),
                      const SizedBox(height: 16),
                      if (overdue > 0 || pending > 0)
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          child: _AlertCard(
                            overdue: overdue.toInt(),
                            pending: pending.toInt(),
                            onTap: () => context.push('/home/invoices'),
                          ),
                        ),
                      const SizedBox(height: 32),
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

// ─── Header (orange, Shopee-style) ──────────────────────────────────────────

class _Header extends StatelessWidget {
  final String name;
  final bool hasAlert;
  final VoidCallback onNotif;
  const _Header(
      {required this.name, required this.hasAlert, required this.onNotif});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.fromLTRB(
          16, MediaQuery.of(context).padding.top + 14, 16, 16),
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          colors: [Color(0xFFEE5B1E), Color(0xFFE65C00)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Halo, $name',
                        style: const TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w700,
                            color: Colors.white)),
                    const SizedBox(height: 2),
                    Text('Kelola kost Anda dengan mudah',
                        style: TextStyle(
                            fontSize: 12,
                            color: Colors.white.withValues(alpha: 0.85))),
                  ],
                ),
              ),
              Stack(
                children: [
                  InkWell(
                    onTap: onNotif,
                    borderRadius: BorderRadius.circular(10),
                    child: Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.18),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: const Icon(Icons.notifications_none_rounded,
                          size: 22, color: Colors.white),
                    ),
                  ),
                  if (hasAlert)
                    Positioned(
                      top: 7,
                      right: 7,
                      child: Container(
                          width: 8,
                          height: 8,
                          decoration: BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                            border: Border.all(
                                color: AppColors.primary, width: 1.5),
                          )),
                    ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }
}

// ─── Balance Card (floating) ────────────────────────────────────────────────

class _BalanceCard extends StatelessWidget {
  final num income, expense, net;
  const _BalanceCard(
      {required this.income, required this.expense, required this.net});

  @override
  Widget build(BuildContext context) {
    final pos = net >= 0;
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
              color: Colors.black.withValues(alpha: 0.06),
              blurRadius: 16,
              offset: const Offset(0, 4)),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(
                Icons.account_balance_wallet_outlined,
                size: 16,
                color: AppColors.textMuted,
              ),
              SizedBox(width: 6),
              Text(
                'Pendapatan Bersih Bulan Ini',
                style: TextStyle(
                  fontSize: 12,
                  color: AppColors.textMuted,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            '${pos ? '' : '-'}${CurrencyFormatter.format(net.abs())}',
            style: TextStyle(
              fontSize: 26,
              fontWeight: FontWeight.w700,
              color: pos ? AppColors.textPrimary : AppColors.danger,
              fontFamily: 'Inter',
            ),
          ),
          const SizedBox(height: 16),
          Container(height: 1, color: AppColors.border),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: _miniStat(
                  Icons.arrow_downward_rounded,
                  'Pemasukan',
                  income,
                  AppColors.success,
                ),
              ),
              Container(
                width: 1,
                height: 34,
                color: AppColors.border,
              ),
              Expanded(
                  child: Padding(
                padding: const EdgeInsets.only(left: 14),
                child: _miniStat(
                  Icons.arrow_upward_rounded,
                  'Pengeluaran',
                  expense,
                  AppColors.danger,
                ),
              )),
            ],
          ),
        ],
      ),
    );
  }

  Widget _miniStat(IconData icon, String label, num value, Color tone) => Row(
        children: [
          Icon(icon, size: 18, color: tone),
          const SizedBox(width: 8),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label,
                  style: const TextStyle(
                      fontSize: 11, color: AppColors.textMuted)),
              const SizedBox(height: 1),
              Text(CurrencyFormatter.formatCompact(value),
                  style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textPrimary)),
            ],
          ),
        ],
      );
}

// ─── Quick Actions Panel (monochrome icons, Shopee grid) ─────────────────────
class _QuickActionsPanel extends StatelessWidget {
  final void Function(String) onTap;
  const _QuickActionsPanel({required this.onTap});

  // All icons share ONE tone (primary) — no rainbow.
  static const _items = [
    ('checkin', Icons.person_add_alt_1_outlined, 'Check-in'),
    ('invoice', Icons.receipt_long_outlined, 'Invoice'),
    ('expense', Icons.account_balance_wallet_outlined, 'Pengeluaran'),
    ('report', Icons.insert_chart_outlined, 'Laporan'),
    ('visitor', Icons.how_to_reg_outlined, 'Tamu'),
    ('package', Icons.inventory_2_outlined, 'Paket'),
    ('property', Icons.apartment_outlined, 'Properti'),
    ('broadcast', Icons.campaign_outlined, 'Pengumuman'),
  ];

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.04),
            blurRadius: 12,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Padding(
            padding: EdgeInsets.only(left: 22, top: 12),
            child: Text(
              'Menu',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: AppColors.textPrimary,
              ),
            ),
          ),
          const SizedBox(height: 4),
          GridView.count(
            padding: EdgeInsets.zero,
            crossAxisCount: 4,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            children: _items
                .map((a) => InkWell(
                      onTap: () => onTap(a.$1),
                      borderRadius: BorderRadius.circular(12),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Container(
                            width: 48,
                            height: 48,
                            decoration: BoxDecoration(
                              color: AppColors.primaryLight,
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child:
                                Icon(a.$2, size: 22, color: AppColors.primary),
                          ),
                          const SizedBox(height: 7),
                          Text(
                            a.$3,
                            textAlign: TextAlign.center,
                            maxLines: 2,
                            style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.textSecondary,
                              fontWeight: FontWeight.w500,
                              height: 1.15,
                            ),
                          ),
                        ],
                      ),
                    ))
                .toList(),
          ),
        ],
      ),
    );
  }
}

// ─── Occupancy Card ──────────────────────────────────────────────────────────

class _OccupancyCard extends StatelessWidget {
  final int total, occupied, available;
  final double rate;
  const _OccupancyCard(
      {required this.total,
      required this.occupied,
      required this.available,
      required this.rate});

  @override
  Widget build(BuildContext context) {
    final pct = (rate * 100).toStringAsFixed(0);
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
              color: Colors.black.withValues(alpha: 0.04),
              blurRadius: 12,
              offset: const Offset(0, 2)),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Row(children: [
                Icon(Icons.meeting_room_outlined,
                    size: 16, color: AppColors.textSecondary),
                SizedBox(width: 6),
                Text('Tingkat Hunian',
                    style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary)),
              ]),
              Text('$pct%',
                  style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: AppColors.primary)),
            ],
          ),
          const SizedBox(height: 14),
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: LinearProgressIndicator(
              value: rate.clamp(0.0, 1.0),
              minHeight: 8,
              backgroundColor: AppColors.border,
              valueColor: const AlwaysStoppedAnimation(AppColors.primary),
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              _dot('$occupied Terisi', AppColors.primary),
              const SizedBox(width: 16),
              _dot('$available Tersedia', AppColors.border),
              const Spacer(),
              Text('$total total kamar',
                  style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textMuted,
                      fontWeight: FontWeight.w500)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _dot(String label, Color color) => Row(children: [
        Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
        const SizedBox(width: 6),
        Text(label,
            style: const TextStyle(
                fontSize: 12,
                color: AppColors.textSecondary,
                fontWeight: FontWeight.w500)),
      ]);
}

// ─── Subscription Banner (trial hampir habis / akun disuspend) ───────────────

class _SubscriptionBanner extends StatelessWidget {
  final Map<String, dynamic> subscription;
  final VoidCallback onTap;
  const _SubscriptionBanner({required this.subscription, required this.onTap});

  // Tampilkan hanya saat trial <= 3 hari, atau akun suspended/expired.
  static bool shouldShow(Map<String, dynamic>? sub) {
    if (sub == null) return false;
    final status = (sub['status'] ?? '').toString();
    if (status == 'suspended' || status == 'expired') return true;
    if (status == 'trial') {
      final d = sub['trial_days_left'];
      return d != null && (d as num) <= 3;
    }
    return false;
  }

  @override
  Widget build(BuildContext context) {
    final status = (subscription['status'] ?? '').toString();
    final isBlocked = status == 'suspended' || status == 'expired';
    final daysLeft = subscription['trial_days_left'];

    final Color tone = isBlocked ? AppColors.danger : AppColors.warning;
    final Color toneBg = isBlocked ? AppColors.dangerBg : AppColors.warningBg;
    final String title =
        isBlocked ? 'Akun Disuspend' : 'Masa Trial Hampir Berakhir';
    final String message = isBlocked
        ? 'Berlangganan sekarang untuk mengaktifkan kembali akun Anda.'
        : (daysLeft != null
            ? 'Trial berakhir $daysLeft hari lagi. Berlangganan agar akun tidak tersuspend.'
            : 'Trial Anda akan segera berakhir. Berlangganan sekarang.');

    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: tone.withValues(alpha: 0.35)),
        ),
        child: Row(children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
                color: toneBg, borderRadius: BorderRadius.circular(10)),
            child: Icon(
                isBlocked
                    ? Icons.lock_outline_rounded
                    : Icons.access_time_rounded,
                color: tone,
                size: 20),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title,
                    style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary)),
                const SizedBox(height: 2),
                Text(message,
                    style: const TextStyle(
                        fontSize: 12, color: AppColors.textSecondary)),
              ],
            ),
          ),
          const Icon(Icons.chevron_right_rounded,
              size: 20, color: AppColors.textMuted),
        ]),
      ),
    );
  }
}

// ─── Alert Card ──────────────────────────────────────────────────────────────

class _AlertCard extends StatelessWidget {
  final int overdue, pending;
  final VoidCallback onTap;
  const _AlertCard(
      {required this.overdue, required this.pending, required this.onTap});

  @override
  Widget build(BuildContext context) => InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            border:
                Border.all(color: AppColors.warning.withValues(alpha: 0.35)),
          ),
          child: Row(children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                  color: AppColors.warningBg,
                  borderRadius: BorderRadius.circular(10)),
              child: const Icon(Icons.error_outline_rounded,
                  color: AppColors.warning, size: 20),
            ),
            const SizedBox(width: 12),
            Expanded(
                child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                  const Text(
                    'Tagihan Perlu Perhatian',
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    [
                      if (overdue > 0) '$overdue terlambat',
                      if (pending > 0) '$pending menunggu'
                    ].join('  -  '),
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ])),
            const Icon(Icons.chevron_right_rounded,
                size: 20, color: AppColors.textMuted),
          ]),
        ),
      );
}
