const OwnerSubscription = require('../models/OwnerSubscription');
const Property = require('../models/Property');
const Room = require('../models/Room');
const Tenant = require('../models/Tenant');

const RESOURCES = {
  property: {
    label: 'properti',
    quotaField: 'base_property_quota',
    count: (ownerId) => Property.countDocuments({ owner_id: ownerId, is_deleted: false }),
  },
  room: {
    label: 'kamar',
    quotaField: 'base_room_quota',
    count: (ownerId) => Room.countDocuments({ owner_id: ownerId, is_deleted: false }),
  },
  tenant: {
    label: 'penghuni aktif',
    quotaField: 'base_tenant_quota',
    count: (ownerId) => Tenant.countDocuments({ owner_id: ownerId, status: 'active', is_deleted: false }),
  },
};

/**
 * Memastikan owner masih boleh menambah resource sesuai paketnya.
 * - Paket dengan allow_overage = true (paket berbayar): kelebihan kuota diizinkan
 *   dan akan ditagih sebagai biaya tambahan, jadi TIDAK diblokir di sini.
 * - Paket dengan allow_overage = false (mis. Free): jika kuota sudah penuh,
 *   owner diblokir dan diminta upgrade.
 * - Tanpa langganan/paket: tidak diblokir di sini (kasus ditangani oleh alur lain).
 */
const enforceQuota = async (ownerId, resource) => {
  const cfg = RESOURCES[resource];
  if (!cfg || !ownerId) return;

  const sub = await OwnerSubscription.findOne({ owner_id: ownerId }).populate('plan_id');
  if (!sub || !sub.plan_id) return;

  const plan = sub.plan_id;
  if (plan.allow_overage) return;

  const quota = plan[cfg.quotaField];
  const current = await cfg.count(ownerId);
  if (current >= quota) {
    throw {
      statusCode: 422,
      code: 'QUOTA_EXCEEDED',
      message: `Kuota ${cfg.label} pada paket ${plan.name} (maks. ${quota}) sudah penuh. Silakan upgrade paket untuk menambah lagi.`,
    };
  }
};

/**
 * Memastikan paket tujuan masih muat dengan pemakaian owner saat ini.
 * Dipakai saat ganti/downgrade paket: jika paket tujuan TIDAK mengizinkan overage
 * (mis. Free) dan pemakaian sudah melebihi kuotanya, perubahan ditolak.
 * Paket dengan allow_overage = true selalu diizinkan (kelebihan ditagih sebagai overage).
 */
const assertPlanFitsUsage = async (ownerId, plan) => {
  if (!plan || plan.allow_overage) return;

  const [props, rooms, tenants] = await Promise.all([
    RESOURCES.property.count(ownerId),
    RESOURCES.room.count(ownerId),
    RESOURCES.tenant.count(ownerId),
  ]);

  const violations = [];
  if (props > plan.base_property_quota) violations.push(`properti (${props}/${plan.base_property_quota})`);
  if (rooms > plan.base_room_quota) violations.push(`kamar (${rooms}/${plan.base_room_quota})`);
  if (tenants > plan.base_tenant_quota) violations.push(`penghuni aktif (${tenants}/${plan.base_tenant_quota})`);

  if (violations.length > 0) {
    throw {
      statusCode: 422,
      code: 'USAGE_EXCEEDS_PLAN',
      message: `Pemakaian melebihi kuota paket ${plan.name}: ${violations.join(', ')}. Kurangi data terlebih dahulu atau pilih paket yang lebih besar.`,
    };
  }
};

module.exports = { enforceQuota, assertPlanFitsUsage };
