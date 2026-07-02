const argon2 = require('argon2');
const User = require('../models/User');
const UserPermission = require('../models/UserPermission');
const { permissions } = require('./permissions.seeder');

const seedSuperAdmin = async () => {
  const email = process.env.SA_EMAIL || 'superadmin@kosanku.id';
  const password = process.env.SA_PASSWORD || 'Admin@Kosanku2026';

  console.log('Seeding Super Admin...');
  let sa = await User.findOne({ email, is_deleted: false });

  if (!sa) {
    const password_hash = await argon2.hash(password);
    sa = await User.create({
      full_name: 'Super Admin',
      email,
      password_hash,
      role: 'super_admin',
      is_active: true,
      language_preference: 'id',
    });
    console.log(`✓ Super Admin created: ${email}`);
  } else {
    console.log(`✓ Super Admin already exists: ${email}`);
  }

  const allPermissionKeys = permissions.map((p) => p.key);
  await UserPermission.findOneAndUpdate(
    { user_id: sa._id },
    { user_id: sa._id, permissions: allPermissionKeys, granted_at: new Date() },
    { upsert: true, new: true }
  );

  console.log(`✓ Super Admin permissions assigned (${allPermissionKeys.length} permissions).`);
};

module.exports = { seedSuperAdmin };
