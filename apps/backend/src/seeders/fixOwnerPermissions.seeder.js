/**
 * One-time script to grant full owner permissions to ALL existing Owner accounts.
 * Run with: npm run seed:fix-owner-permissions
 *
 * Safe to run multiple times — uses upsert so it won't duplicate entries.
 */
require('dotenv').config();
const connectDB = require('../config/database');
const User = require('../models/User');
const UserPermission = require('../models/UserPermission');

const OWNER_PERMISSIONS = [
  'auth:login', 'auth:logout', 'auth:refresh_token', 'auth:reset_password',
  'user:self:read', 'user:self:update', 'user:self:change_password', 'user:self:change_language',
  'user:security:create', 'user:security:read', 'user:security:update',
  'user:security:delete', 'user:security:assign_property',
  'property:create', 'property:read_own', 'property:update_own', 'property:delete_own',
  'property:photo:upload', 'property:photo:delete', 'property:facility:manage',
  'room:create', 'room:read_own', 'room:update_own', 'room:delete_own',
  'room:photo:upload', 'room:photo:delete', 'room:pricing:manage', 'room:capacity:manage',
  'tenant:create', 'tenant:read_own', 'tenant:update_own', 'tenant:delete_own',
  'tenant:checkin', 'tenant:checkout', 'tenant:photo:upload', 'tenant:blacklist:manage',
  'payment:scheme:manage', 'payment:invoice:read_own', 'payment:invoice:generate',
  'payment:manual:confirm', 'payment:deposit:manage',
  'expense:create', 'expense:read_own', 'expense:update_own',
  'expense:delete_own', 'expense:category:manage',
  'notification:read_own', 'notification:mark_read',
  'notification:broadcast:send', 'notification:scheme:manage',
  'package:create', 'package:read_own', 'package:update', 'package:notify',
  'visitor:create', 'visitor:read_own', 'visitor:update', 'visitor:delete',
  'report:financial:read', 'report:financial:export',
  'report:occupancy:read', 'report:tenant:read',
  'review:read', 'review:delete',
  'feature:blacklist:toggle', 'feature:deposit:toggle',
  'feature:review:toggle', 'feature:package:toggle',
  'subscription:billing:read_own', 'subscription:billing:pay',
];

const fixOwnerPermissions = async () => {
  await connectDB();
  try {
    const owners = await User.find({ role: 'owner', is_deleted: false });
    console.log(`Found ${owners.length} owner(s).`);

    for (const owner of owners) {
      await UserPermission.findOneAndUpdate(
        { user_id: owner._id },
        { user_id: owner._id, permissions: OWNER_PERMISSIONS, granted_at: new Date() },
        { upsert: true, new: true }
      );
      console.log(`✓ Permissions updated for: ${owner.email}`);
    }

    console.log('\n✅ All owner permissions fixed.');
  } catch (err) {
    console.error('❌ Error:', err);
  } finally {
    process.exit(0);
  }
};

fixOwnerPermissions();
