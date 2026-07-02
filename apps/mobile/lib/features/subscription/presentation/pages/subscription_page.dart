import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/constants/app_colors.dart';
import '../../../../core/network/api_client.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/date_helper.dart';
import '../../../../core/utils/currency_formatter.dart';
import '../../../../shared/widgets/status_badge.dart';
import '../../../../shared/widgets/error_widget.dart';
import '../../../../shared/widgets/custom_button.dart';

class SubscriptionPage extends StatefulWidget {
  const SubscriptionPage({super.key});

  @override
  State<SubscriptionPage> createState() => _SubscriptionPageState();
}

class _SubscriptionPageState extends State<SubscriptionPage> {
  Map<String, dynamic>? _subscription;
  List<dynamic> _plans = [];
  bool _loading = true;
  bool _submitting = false;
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
      final results = await Future.wait([
        ApiClient.dio.get(ApiConstants.subscriptionMe),
        ApiClient.dio.get(ApiConstants.subscriptionPlans),
      ]);
      setState(() {
        _subscription = results[0].data['data'];
        _plans = results[1].data['data'] ?? [];
        _loading = false;
      });
    } catch (_) {
      setState(() {
        _error = 'Gagal memuat data subscription.';
        _loading = false;
      });
    }
  }

  Future<void> _subscribe(String planId, String billingCycle) async {
    setState(() => _submitting = true);
    try {
      final res = await ApiClient.dio.post(
        ApiConstants.subscriptionSubscribe,
        data: {'plan_id': planId, 'billing_cycle': billingCycle},
      );
      final data = res.data['data'];
      if (mounted) _showPaymentDialog(data);
    } on DioException catch (e) {
      final msg = e.response?.data is Map
          ? (e.response!.data['error']?['message'] as String?)
          : null;
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
              content:
                  Text(msg ?? 'Gagal membuat tagihan. Silakan coba lagi.')),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text('Gagal membuat tagihan. Silakan coba lagi.')),
        );
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  void _showPaymentDialog(Map<String, dynamic> data) {
    final invoice = data['invoice'] ?? {};
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.textInverse,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Tagihan Dibuat',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('No. Invoice: ${invoice['invoice_number'] ?? '-'}',
                style:
                    const TextStyle(fontSize: 13, color: AppColors.textMuted)),
            const SizedBox(height: 8),
            Text(CurrencyFormatter.format(invoice['total_amount'] ?? 0),
                style: const TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary)),
            const SizedBox(height: 12),
            const Text(
                'Selesaikan pembayaran melalui QRIS Midtrans. Akun Anda akan aktif otomatis setelah pembayaran dikonfirmasi.',
                style: TextStyle(fontSize: 13, color: AppColors.textSecondary)),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.of(ctx).pop();
              _load();
            },
            child: const Text('Selesai'),
          ),
        ],
      ),
    );
  }

  void _showPlanPicker() {
    if (_plans.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Belum ada paket langganan tersedia.')),
      );
      return;
    }
    String selectedPlanId = _subscription?['plan_id'] is Map
        ? _subscription!['plan_id']['_id']
        : (_plans.first['_id']);
    String cycle = _subscription?['billing_cycle'] ?? 'monthly';

    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.textInverse,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(
          top: Radius.circular(20),
        ),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) => Padding(
          padding: EdgeInsets.only(
              top: MediaQuery.of(ctx).viewInsets.top,
              bottom: MediaQuery.of(ctx).viewInsets.bottom,),
          child: SafeArea(
            child: SingleChildScrollView(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Center(
                      child: Container(
                        width: 40,
                        height: 4,
                        margin: const EdgeInsets.only(bottom: 16),
                        decoration: BoxDecoration(
                          color: AppColors.border,
                          borderRadius: BorderRadius.circular(999),
                        ),
                      ),
                    ),
                    const Text(
                      'Pilih Paket Langganan',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 16),
                    ..._plans.map((p) {
                      final id = p['_id'];
                      final selected = id == selectedPlanId;
                      return GestureDetector(
                        onTap: () => setSheet(() => selectedPlanId = id),
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: selected
                                ? AppColors.primaryLight
                                : AppColors.background,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                                color: selected
                                    ? AppColors.primary
                                    : AppColors.border,
                                width: 1.5),
                          ),
                          child: Row(
                            children: [
                              Icon(
                                  selected
                                      ? Icons.radio_button_checked
                                      : Icons.radio_button_unchecked,
                                  color: selected
                                      ? AppColors.primary
                                      : AppColors.textMuted,
                                  size: 20),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(p['name'] ?? '-',
                                        style: const TextStyle(
                                            fontSize: 14,
                                            fontWeight: FontWeight.w600,
                                            color: AppColors.textPrimary)),
                                    Padding(
                                      padding: const EdgeInsets.only(top: 2),
                                      child: Text(
                                        '${(p['description'] ?? '').toString().isNotEmpty ? '${p['description']} ' : ''}'
                                        'Hingga ${p['base_property_quota']} properti, '
                                        '${p['base_room_quota']} kamar, dan '
                                        '${p['base_tenant_quota']} penghuni.',
                                        style: const TextStyle(
                                            fontSize: 12,
                                            color: AppColors.textMuted),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              Builder(builder: (_) {
                                final monthly =
                                    (p['base_price_monthly'] ?? 0) as num;
                                final disc =
                                    (p['yearly_discount_percent'] ?? 0) as num;
                                final isYearly = cycle == 'yearly';
                                final price = isYearly
                                    ? (monthly * 12 * (1 - disc / 100)).round()
                                    : monthly;
                                return Column(
                                  crossAxisAlignment: CrossAxisAlignment.end,
                                  children: [
                                    Text(
                                        '${CurrencyFormatter.format(price)}${isYearly ? '/thn' : '/bln'}',
                                        style: const TextStyle(
                                            fontSize: 13,
                                            fontWeight: FontWeight.w600,
                                            color: AppColors.primary)),
                                    if (isYearly && disc > 0)
                                      Text('hemat ${disc.toStringAsFixed(0)}%',
                                          style: const TextStyle(
                                              fontSize: 11,
                                              fontWeight: FontWeight.w500,
                                              color: AppColors.success)),
                                  ],
                                );
                              }),
                            ],
                          ),
                        ),
                      );
                    }),
                    const SizedBox(height: 8),
                    const Text('Siklus Penagihan',
                        style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textSecondary)),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                            child: _cycleOption('monthly', 'Bulanan', cycle,
                                (c) => setSheet(() => cycle = c))),
                        const SizedBox(width: 10),
                        Expanded(
                            child: _cycleOption('yearly', 'Tahunan (hemat)',
                                cycle, (c) => setSheet(() => cycle = c))),
                      ],
                    ),
                    const SizedBox(height: 20),
                    CustomButton(
                      label: 'Lanjut ke Pembayaran',
                      onPressed: () {
                        Navigator.of(ctx).pop();
                        _subscribe(selectedPlanId, cycle);
                      },
                    ),
                    const SizedBox(height: 8),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _cycleOption(
      String value, String label, String current, void Function(String) onTap) {
    final selected = value == current;
    return GestureDetector(
      onTap: () => onTap(value),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12),
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: selected ? AppColors.primaryLight : AppColors.background,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
              color: selected ? AppColors.primary : AppColors.border,
              width: 1.5),
        ),
        child: Text(label,
            style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: selected ? AppColors.primary : AppColors.textSecondary)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final status = _subscription?['status'] ?? '';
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
          'Langganan Saya',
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
          : _error != null
              ? AppErrorWidget(message: _error!, onRetry: _load)
              : RefreshIndicator(
                  onRefresh: _load,
                  child: SafeArea(
                    child: SingleChildScrollView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          if (_subscription == null)
                            _emptyCard()
                          else ...[
                            _statusCard(status),
                            if (_subscription?['plan_id'] is Map) ...[
                              const SizedBox(height: 16),
                              _usageCard(),
                            ],
                            if (status == 'trial') ...[
                              const SizedBox(height: 16),
                              _trialBanner(),
                            ],
                            if (status == 'suspended' ||
                                status == 'expired') ...[
                              const SizedBox(height: 16),
                              _suspendedBanner(),
                            ],
                          ],
                        ],
                      ),
                    ),
                  ),
                ),
    );
  }

  Widget _statusCard(String status) => Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppColors.textInverse,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: AppColors.border,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Status Langganan',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                  ),
                ),
                _statusBadge(status),
              ],
            ),
            const SizedBox(height: 12),
            if (_subscription?['plan_id'] is Map)
              _row('Paket', _subscription!['plan_id']['name'] ?? '-'),
            _row(
                'Siklus',
                _subscription?['billing_cycle'] == 'yearly'
                    ? 'Tahunan'
                    : 'Bulanan'),
            _row(
              status == 'trial' ? 'Trial berakhir' : 'Periode berakhir',
              DateHelper.formatDate(
                _subscription?['current_period_end'] != null
                    ? DateTime.parse(_subscription!['current_period_end'])
                    : null,
              ),
            ),
          ],
        ),
      );

  Widget _usageCard() {
    final plan = _subscription!['plan_id'] as Map;
    final allowOverage = plan['allow_overage'] == true;

    int n(dynamic v) => (v ?? 0) is num ? (v ?? 0).toInt() : 0;

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.textInverse,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text(
                'Pemakaian Paket',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary,
                ),
              ),
              Text(
                allowOverage ? 'Kelebihan akan ditagih' : 'Tanpa kelebihan',
                style: const TextStyle(
                  fontSize: 10,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          _usageRow(
              'Properti',
              n(_subscription?['current_property_count']),
              n(plan['base_property_quota']),
              n(plan['price_per_property']),
              allowOverage),
          const SizedBox(height: 14),
          _usageRow(
              'Kamar',
              n(_subscription?['current_room_count']),
              n(plan['base_room_quota']),
              n(plan['price_per_room']),
              allowOverage),
          const SizedBox(height: 14),
          _usageRow(
              'Penghuni aktif',
              n(_subscription?['current_tenant_count']),
              n(plan['base_tenant_quota']),
              n(plan['price_per_tenant']),
              allowOverage),
        ],
      ),
    );
  }

  Widget _usageRow(
      String label, int current, int quota, int pricePer, bool allowOverage) {
    final unlimited = quota >= 999999;
    final ratio = quota > 0 ? (current / quota) : 0.0;
    final over = !unlimited && current > quota;
    final nearLimit = !unlimited && !over && ratio >= 0.8;

    final Color tone = over
        ? AppColors.danger
        : (nearLimit ? AppColors.warning : AppColors.primary);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              label,
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w500,
                color: AppColors.textPrimary,
              ),
            ),
            Text(
              unlimited ? '$current / ∞' : '$current / $quota',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: tone,
              ),
            ),
          ],
        ),
        const SizedBox(height: 6),
        ClipRRect(
          borderRadius: BorderRadius.circular(999),
          child: LinearProgressIndicator(
            value: unlimited ? 0.04 : ratio.clamp(0.0, 1.0).toDouble(),
            minHeight: 6,
            backgroundColor: AppColors.border,
            valueColor: AlwaysStoppedAnimation(tone),
          ),
        ),
      ],
    );
  }

  Widget _emptyCard() => Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppColors.textInverse,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: AppColors.border,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Anda belum berlangganan',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 6),
            const Text(
              'Pilih paket untuk mulai menggunakan seluruh fitur Kosanku.',
              style: TextStyle(
                fontSize: 12,
                color: AppColors.textSecondary,
              ),
            ),
            const SizedBox(height: 14),
            CustomButton(
              label: _submitting ? 'Memproses...' : 'Berlangganan Sekarang',
              onPressed: _submitting ? () {} : _showPlanPicker,
              loading: _submitting,
            ),
          ],
        ),
      );

  Widget _trialBanner() {
    final daysLeft = _subscription?['trial_days_left'];
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.textInverse,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            daysLeft != null
                ? 'Masa trial tersisa $daysLeft hari lagi!'
                : 'Masa Trial',
            style: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w600,
              color: AppColors.warning,
            ),
          ),
          const SizedBox(height: 6),
          const Text(
              'Berlangganan sebelum masa trial berakhir agar akun Anda tidak tersuspend.',
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary)),
          const SizedBox(height: 12),
          CustomButton(
            label: _submitting ? 'Memproses...' : 'Berlangganan Sekarang',
            onPressed: _submitting ? () {} : _showPlanPicker,
            loading: _submitting,
          ),
        ],
      ),
    );
  }

  Widget _suspendedBanner() => Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
            color: AppColors.dangerBg,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.danger.withValues(alpha: 0.2))),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(children: [
              Icon(Icons.warning_rounded, color: AppColors.danger, size: 16),
              SizedBox(width: 6),
              Text('Akun Disuspend',
                  style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: AppColors.danger)),
            ]),
            const SizedBox(height: 6),
            const Text(
                'Akun Anda disuspend karena belum berlangganan. Pilih paket dan lakukan pembayaran untuk mengaktifkan kembali.',
                style: TextStyle(fontSize: 13, color: AppColors.textSecondary)),
            const SizedBox(height: 12),
            CustomButton(
              label: _submitting ? 'Memproses...' : 'Berlangganan Sekarang',
              onPressed: _submitting ? () {} : _showPlanPicker,
              loading: _submitting,
            ),
          ],
        ),
      );

  Widget _row(String label, String value) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Row(children: [
          SizedBox(
            width: 130,
            child: Text(
              label,
              style: const TextStyle(
                fontSize: 12,
                color: AppColors.textSecondary,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppColors.textPrimary,
              ),
            ),
          ),
        ]),
      );

  StatusBadge _statusBadge(String status) {
    switch (status) {
      case 'active':
        return StatusBadge.success('Aktif');
      case 'trial':
        return StatusBadge.warning('Trial');
      case 'suspended':
        return StatusBadge.danger('Suspend');
      case 'expired':
        return StatusBadge.neutral('Expired');
      default:
        return StatusBadge.neutral(status);
    }
  }
}
