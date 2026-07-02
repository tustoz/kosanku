require('dotenv').config();
const connectDB = require('../config/database');
const { seedPermissions } = require('./permissions.seeder');
const { seedSubscriptionPlans } = require('./subscriptionPlans.seeder');
const { seedSuperAdmin } = require('./superAdmin.seeder');
const { seedBackfillTrialSubscriptions } = require('./backfillTrialSubscriptions.seeder');
const { seedDefaultExpenseCategories } = require('./defaultExpenseCategories.seeder');

const runSeeders = async () => {
  await connectDB();
  try {
    await seedPermissions();
    await seedSubscriptionPlans();
    await seedSuperAdmin();
    await seedBackfillTrialSubscriptions();
    await seedDefaultExpenseCategories();
    console.log('\n✅ All seeders completed successfully.');
  } catch (err) {
    console.error('❌ Seeder error:', err);
  } finally {
    process.exit(0);
  }
};

runSeeders();
