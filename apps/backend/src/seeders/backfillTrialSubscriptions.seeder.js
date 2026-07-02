const User = require('../models/User');
const OwnerSubscription = require('../models/OwnerSubscription');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const { addDays } = require('../utils/dateHelper');

// Memberi masa trial 7 hari kepada owner lama yang belum punya OwnerSubscription sama sekali,
// supaya seluruh owner memiliki state langganan yang konsisten. Idempoten.
const seedBackfillTrialSubscriptions = async () => {
  console.log('Backfilling trial subscriptions for existing owners...');

  const owners = await User.find({ role: 'owner', is_deleted: false }).select('_id');
  const defaultPlan = await SubscriptionPlan.findOne({ is_active: true }).sort({ base_price_monthly: 1 });

  let created = 0;
  for (const owner of owners) {
    const existing = await OwnerSubscription.findOne({ owner_id: owner._id });
    if (existing) continue;

    const now = new Date();
    const trialEnd = addDays(now, 7);
    await OwnerSubscription.create({
      owner_id: owner._id,
      plan_id: defaultPlan ? defaultPlan._id : null,
      billing_cycle: 'monthly',
      status: 'trial',
      current_period_start: now,
      current_period_end: trialEnd,
      trial_ends_at: trialEnd,
    });
    created += 1;
  }

  console.log(`✓ Backfill selesai. ${created} trial subscription dibuat (dari ${owners.length} owner).`);
};

module.exports = { seedBackfillTrialSubscriptions };
