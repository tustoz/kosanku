const argon2 = require('argon2');
const { v4: uuidv4 } = require('uuid');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const UserPermission = require('../models/UserPermission');
const RefreshToken = require('../models/RefreshToken');
const PasswordResetToken = require('../models/PasswordResetToken');
const {
  generateAccessToken,
  generateRefreshToken,
  generateTokenFamily,
  verifyRefreshToken,
} = require('../utils/generateToken');
const hashToken = require('../utils/hashToken');
const { addDays } = require('../utils/dateHelper');
const env = require('../config/env');
const logger = require('../utils/logger');

const login = async ({ email, password, deviceInfo, ip }) => {
  const user = await User.findOne({ email, is_deleted: false });
  if (!user) throw { statusCode: 401, message: 'Email atau password salah.', code: 'INVALID_CREDENTIALS' };
  if (!user.is_active) throw { statusCode: 401, message: 'Akun belum diaktifkan. Hubungi administrator.', code: 'ACCOUNT_INACTIVE' };
  if (user.is_suspended) throw { statusCode: 403, message: 'Akun Anda disuspend. Hubungi Aplika Bisnis.', code: 'ACCOUNT_SUSPENDED' };

  const valid = await argon2.verify(user.password_hash, password);
  if (!valid) throw { statusCode: 401, message: 'Email atau password salah.', code: 'INVALID_CREDENTIALS' };

  const permDoc = await UserPermission.findOne({ user_id: user._id });
  const permissions = permDoc ? permDoc.permissions : [];

  const payload = { id: user._id.toString(), role: user.role, email: user.email };
  const accessToken = generateAccessToken(payload);
  const refreshTokenRaw = generateRefreshToken(payload);
  const family = generateTokenFamily();

  await RefreshToken.create({
    user_id: user._id,
    token_hash: hashToken(refreshTokenRaw),
    family,
    device_info: deviceInfo || null,
    ip_address: ip || null,
    expires_at: addDays(new Date(), 7),
  });

  await User.findByIdAndUpdate(user._id, { last_login_at: new Date() });

  return {
    access_token: accessToken,
    refresh_token: refreshTokenRaw,
    expires_in: 900,
    user: {
      id: user._id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      language_preference: user.language_preference,
      avatar_url: user.avatar_url,
      permissions,
    },
  };
};

const refresh = async (refreshTokenRaw) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshTokenRaw);
  } catch {
    throw { statusCode: 401, message: 'Token tidak valid atau sudah kadaluarsa.', code: 'INVALID_TOKEN' };
  }

  const tokenHash = hashToken(refreshTokenRaw);
  const storedToken = await RefreshToken.findOne({ token_hash: tokenHash });

  if (!storedToken) throw { statusCode: 401, message: 'Token tidak ditemukan.', code: 'INVALID_TOKEN' };

  if (storedToken.is_revoked) {
    await RefreshToken.updateMany({ family: storedToken.family }, { is_revoked: true });
    throw { statusCode: 401, message: 'Sesi tidak valid. Silakan login kembali.', code: 'TOKEN_REUSE' };
  }

  await RefreshToken.findByIdAndUpdate(storedToken._id, { is_revoked: true, used_at: new Date() });

  const user = await User.findById(decoded.id);
  if (!user || user.is_deleted || !user.is_active || user.is_suspended) {
    throw { statusCode: 401, message: 'Akun tidak valid.', code: 'INVALID_ACCOUNT' };
  }

  const payload = { id: user._id.toString(), role: user.role, email: user.email };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken(payload);

  await RefreshToken.create({
    user_id: user._id,
    token_hash: hashToken(newRefreshToken),
    family: storedToken.family,
    device_info: storedToken.device_info,
    ip_address: storedToken.ip_address,
    expires_at: addDays(new Date(), 7),
  });

  return { access_token: newAccessToken, refresh_token: newRefreshToken };
};

const logout = async (userId, refreshTokenRaw) => {
  if (refreshTokenRaw) {
    await RefreshToken.updateMany(
      { token_hash: hashToken(refreshTokenRaw), user_id: userId },
      { is_revoked: true }
    );
  }
};

const forgotPassword = async (email) => {
  const user = await User.findOne({ email, is_deleted: false });
  if (!user) return;

  const token = uuidv4();
  await PasswordResetToken.create({
    user_id: user._id,
    token_hash: hashToken(token),
    expires_at: new Date(Date.now() + 15 * 60 * 1000),
  });

  const resetUrl = `${env.WEB_ADMIN_URL}/reset-password?token=${token}`;

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });

  try {
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: email,
      subject: 'Reset Password — Kosanku',
      html: `
        <p>Halo ${user.full_name},</p>
        <p>Kami menerima permintaan reset password untuk akun Anda di Kosanku.</p>
        <p><a href="${resetUrl}" style="background:#E65C00;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px;">Reset Password</a></p>
        <p>Link berlaku selama 15 menit.</p>
        <p>Jika Anda tidak meminta reset password, abaikan email ini.</p>
        <br><p>Tim Kosanku</p>
      `,
    });
  } catch (err) {
    logger.error('Email send error:', err.message);
  }
};

const resetPassword = async (token, newPassword) => {
  const tokenHash = hashToken(token);
  const resetToken = await PasswordResetToken.findOne({
    token_hash: tokenHash,
    is_used: false,
    expires_at: { $gt: new Date() },
  });

  if (!resetToken) throw { statusCode: 400, message: 'Link reset password sudah tidak valid atau kadaluarsa.', code: 'INVALID_RESET_TOKEN' };

  const newHash = await argon2.hash(newPassword);
  await User.findByIdAndUpdate(resetToken.user_id, { password_hash: newHash });
  await PasswordResetToken.findByIdAndUpdate(resetToken._id, { is_used: true });
  await RefreshToken.updateMany({ user_id: resetToken.user_id }, { is_revoked: true });
};

module.exports = { login, refresh, logout, forgotPassword, resetPassword };
