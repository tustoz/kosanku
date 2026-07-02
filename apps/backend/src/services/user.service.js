const argon2 = require('argon2');
const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');
const UserPermission = require('../models/UserPermission');
const ImageKitService = require('./imagekit.service');
const SubscriptionService = require('./subscription.service');
const logger = require('../utils/logger');

const DEFAULT_PERMISSIONS = {
  owner: [
    // Auth & self
    'auth:login', 'auth:logout', 'auth:refresh_token', 'auth:reset_password',
    'user:self:read', 'user:self:update', 'user:self:change_password', 'user:self:change_language',
    // Security staff management
    'user:security:create', 'user:security:read', 'user:security:update',
    'user:security:delete', 'user:security:assign_property',
    // Property
    'property:create', 'property:read_own', 'property:update_own', 'property:delete_own',
    'property:photo:upload', 'property:photo:delete', 'property:facility:manage',
    // Room
    'room:create', 'room:read_own', 'room:update_own', 'room:delete_own',
    'room:photo:upload', 'room:photo:delete', 'room:pricing:manage', 'room:capacity:manage',
    // Tenant
    'tenant:create', 'tenant:read_own', 'tenant:update_own', 'tenant:delete_own',
    'tenant:checkin', 'tenant:checkout', 'tenant:photo:upload', 'tenant:blacklist:manage',
    // Payment
    'payment:scheme:manage', 'payment:invoice:read_own', 'payment:invoice:generate',
    'payment:manual:confirm', 'payment:deposit:manage',
    // Expense
    'expense:create', 'expense:read_own', 'expense:update_own',
    'expense:delete_own', 'expense:category:manage',
    // Notifications
    'notification:read_own', 'notification:mark_read',
    'notification:broadcast:send', 'notification:scheme:manage',
    // Package & Visitor
    'package:create', 'package:read_own', 'package:update', 'package:notify',
    'visitor:create', 'visitor:read_own', 'visitor:update', 'visitor:delete',
    // Reports
    'report:financial:read', 'report:financial:export',
    'report:occupancy:read', 'report:tenant:read',
    // Reviews
    'review:read', 'review:delete',
    // Optional feature toggles
    'feature:blacklist:toggle', 'feature:deposit:toggle',
    'feature:review:toggle', 'feature:package:toggle',
    // Subscription
    'subscription:billing:read_own', 'subscription:billing:pay',
  ],
  security: [
    'auth:login', 'auth:logout', 'auth:refresh_token', 'auth:reset_password',
    'user:self:read', 'user:self:update', 'user:self:change_password', 'user:self:change_language',
    'notification:read_own', 'notification:mark_read',
    'property:read_own', 'room:read_own', 'room:read_assigned',
    'tenant:read_all_property',
    'package:create', 'package:read_assigned', 'package:update', 'package:notify',
    'visitor:create', 'visitor:read_assigned', 'visitor:update',
  ],
  tenant: [
    'auth:login', 'auth:logout', 'auth:refresh_token', 'auth:reset_password',
    'user:self:read', 'user:self:update', 'user:self:change_password', 'user:self:change_language',
    'notification:read_own', 'notification:mark_read',
    'payment:invoice:read_self', 'payment:qris:pay',
    'room:read_self', 'tenant:read_self', 'package:read_self',
  ],
};

const createUser = async ({ role, full_name, email, phone, createdBy }) => {
  const exists = await User.findOne({ email, is_deleted: false });
  if (exists) throw { statusCode: 409, message: 'Email sudah terdaftar.', code: 'EMAIL_EXISTS' };

  const tempPassword = uuidv4().substring(0, 12);
  const password_hash = await argon2.hash(tempPassword);

  const user = await User.create({
    full_name,
    email,
    phone: phone || null,
    password_hash,
    role,
    is_active: true,
    created_by: createdBy,
  });

  await UserPermission.create({
    user_id: user._id,
    permissions: DEFAULT_PERMISSIONS[role] || [],
    granted_by: createdBy,
    granted_at: new Date(),
  });

  // Owner baru otomatis mendapat masa trial 7 hari. Jangan gagalkan pembuatan akun bila trial gagal dibuat.
  if (role === 'owner') {
    try {
      await SubscriptionService.createTrialSubscription(user._id);
    } catch (err) {
      logger.error(`Gagal membuat trial subscription untuk owner ${user._id}: ${err.message}`);
    }
  }

  return { user, tempPassword };
};

const getOwners = async ({ page, limit, skip, sort, search }) => {
  const query = { role: 'owner', is_deleted: false };
  if (search) query.$or = [{ full_name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
  const [data, total] = await Promise.all([
    User.find(query).sort(sort).skip(skip).limit(limit).select('-password_hash'),
    User.countDocuments(query),
  ]);
  return { data, total };
};

const getSecurities = async ({ ownerId, page, limit, skip, sort, search }) => {
  const query = { role: 'security', is_deleted: false };
  if (ownerId) query.created_by = ownerId;
  if (search) query.$or = [{ full_name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
  const [data, total] = await Promise.all([
    User.find(query).sort(sort).skip(skip).limit(limit).select('-password_hash'),
    User.countDocuments(query),
  ]);
  return { data, total };
};

const getUserById = async (id) => {
  return User.findOne({ _id: id, is_deleted: false }).select('-password_hash');
};

const updateUser = async (id, updates) => {
  return User.findByIdAndUpdate(id, updates, { new: true }).select('-password_hash');
};

const deleteUser = async (id) => {
  return User.findByIdAndUpdate(id, {
    is_deleted: true,
    deleted_at: new Date(),
    is_active: false,
  });
};

const suspendUser = async (id, suspend, reason = null) => {
  return User.findByIdAndUpdate(
    id,
    {
      is_suspended: suspend,
      suspended_at: suspend ? new Date() : null,
      suspension_reason: suspend ? reason : null,
    },
    { new: true }
  ).select('-password_hash');
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId);
  const valid = await argon2.verify(user.password_hash, currentPassword);
  if (!valid) throw { statusCode: 400, message: 'Password saat ini salah.', code: 'INVALID_PASSWORD' };
  const newHash = await argon2.hash(newPassword);
  await User.findByIdAndUpdate(userId, { password_hash: newHash });
};

const updateFcmToken = async (userId, fcmToken) => {
  return User.findByIdAndUpdate(userId, { fcm_token: fcmToken });
};

module.exports = {
  createUser,
  getOwners,
  getSecurities,
  getUserById,
  updateUser,
  deleteUser,
  suspendUser,
  changePassword,
  updateFcmToken,
};
