const SubscriptionPlan = require('../models/SubscriptionPlan');

// Biaya tambahan (overage) berlaku sama di semua paket, hanya ditagih jika kuota terlampaui:
//   - Properti : Rp 25.000 / properti / bulan
//   - Kamar    : Rp  5.000 / kamar / bulan
//   - Penghuni : Rp  1.000 / penghuni / bulan
const OVERAGE = {
  price_per_property: 25000,
  price_per_room: 5000,
  price_per_tenant: 1000,
};

// Kuota sangat besar dipakai untuk merepresentasikan "unlimited" (Enterprise).
const UNLIMITED = 999999;

const plans = [
  {
    name: 'Free',
    description: 'Gratis untuk memulai. Termasuk 1 properti, 5 kamar, dan 5 penghuni aktif.',
    base_price_monthly: 0,
    ...OVERAGE,
    base_property_quota: 1,
    base_room_quota: 5,
    base_tenant_quota: 5,
    yearly_discount_percent: 0,
    allow_overage: false, // Free: kuota penuh => wajib upgrade, tidak ada overage
    is_active: true,
  },
  {
    name: 'Starter',
    description: 'Untuk kost kecil. Termasuk 1 properti, 10 kamar, dan 15 penghuni aktif.',
    base_price_monthly: 49000,
    ...OVERAGE,
    base_property_quota: 1,
    base_room_quota: 10,
    base_tenant_quota: 15,
    yearly_discount_percent: 20,
    allow_overage: true,
    is_active: true,
  },
  {
    name: 'Owner',
    description: 'Untuk satu kost menengah. Termasuk 1 properti, 25 kamar, dan 40 penghuni aktif.',
    base_price_monthly: 99000,
    ...OVERAGE,
    base_property_quota: 1,
    base_room_quota: 25,
    base_tenant_quota: 40,
    yearly_discount_percent: 20,
    allow_overage: true,
    is_active: true,
  },
  {
    name: 'Growth',
    description: 'Untuk beberapa properti. Termasuk 3 properti, 75 kamar, dan 120 penghuni aktif.',
    base_price_monthly: 199000,
    ...OVERAGE,
    base_property_quota: 3,
    base_room_quota: 75,
    base_tenant_quota: 120,
    yearly_discount_percent: 20,
    allow_overage: true,
    is_active: true,
  },
  {
    name: 'Business',
    description: 'Untuk portofolio besar. Termasuk 8 properti, 200 kamar, dan 300 penghuni aktif.',
    base_price_monthly: 399000,
    ...OVERAGE,
    base_property_quota: 8,
    base_room_quota: 200,
    base_tenant_quota: 300,
    yearly_discount_percent: 20,
    allow_overage: true,
    is_active: true,
  },
  {
    name: 'Enterprise',
    description: 'Harga khusus sesuai kontrak. Kuota properti, kamar, dan penghuni tanpa batas / sesuai kesepakatan.',
    base_price_monthly: 0, // custom — ditentukan per kontrak
    price_per_property: 0,
    price_per_room: 0,
    price_per_tenant: 0,
    base_property_quota: UNLIMITED,
    base_room_quota: UNLIMITED,
    base_tenant_quota: UNLIMITED,
    yearly_discount_percent: 0,
    allow_overage: true, // kuota praktis tak terbatas, jadi tak pernah terblokir
    is_active: true,
  },
];

const seedSubscriptionPlans = async () => {
  console.log('Seeding subscription plans...');
  for (const plan of plans) {
    await SubscriptionPlan.findOneAndUpdate({ name: plan.name }, plan, { upsert: true, new: true });
  }
  console.log(`✓ ${plans.length} subscription plan(s) seeded.`);
};

module.exports = { seedSubscriptionPlans, plans };
