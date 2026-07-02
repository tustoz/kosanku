const Permission = require('../models/Permission');

const permissions = [
  // USER MANAGEMENT
  { key: 'user:owner:create', module: 'USER MANAGEMENT', description_id: 'Buat akun Owner baru', description_en: 'Create new Owner account' },
  { key: 'user:owner:read', module: 'USER MANAGEMENT', description_id: 'Lihat data Owner', description_en: 'View Owner data' },
  { key: 'user:owner:update', module: 'USER MANAGEMENT', description_id: 'Edit data Owner', description_en: 'Edit Owner data' },
  { key: 'user:owner:delete', module: 'USER MANAGEMENT', description_id: 'Hapus/nonaktifkan Owner', description_en: 'Delete/deactivate Owner' },
  { key: 'user:owner:suspend', module: 'USER MANAGEMENT', description_id: 'Suspend akun Owner', description_en: 'Suspend Owner account' },
  { key: 'user:security:create', module: 'USER MANAGEMENT', description_id: 'Buat akun Security', description_en: 'Create Security account' },
  { key: 'user:security:read', module: 'USER MANAGEMENT', description_id: 'Lihat data Security', description_en: 'View Security data' },
  { key: 'user:security:update', module: 'USER MANAGEMENT', description_id: 'Edit data Security', description_en: 'Edit Security data' },
  { key: 'user:security:delete', module: 'USER MANAGEMENT', description_id: 'Hapus Security', description_en: 'Delete Security' },
  { key: 'user:security:assign_property', module: 'USER MANAGEMENT', description_id: 'Assign Security ke Properti', description_en: 'Assign Security to Property' },
  { key: 'user:self:read', module: 'USER MANAGEMENT', description_id: 'Lihat profil diri sendiri', description_en: 'View own profile' },
  { key: 'user:self:update', module: 'USER MANAGEMENT', description_id: 'Edit profil diri sendiri', description_en: 'Edit own profile' },
  { key: 'user:self:change_password', module: 'USER MANAGEMENT', description_id: 'Ganti password sendiri', description_en: 'Change own password' },
  { key: 'user:self:change_language', module: 'USER MANAGEMENT', description_id: 'Ganti preferensi bahasa', description_en: 'Change language preference' },
  // PROPERTY MANAGEMENT
  { key: 'property:create', module: 'PROPERTY MANAGEMENT', description_id: 'Buat properti baru', description_en: 'Create new property' },
  { key: 'property:read', module: 'PROPERTY MANAGEMENT', description_id: 'Lihat semua properti', description_en: 'View all properties' },
  { key: 'property:read_own', module: 'PROPERTY MANAGEMENT', description_id: 'Lihat properti milik sendiri', description_en: 'View own properties' },
  { key: 'property:update', module: 'PROPERTY MANAGEMENT', description_id: 'Edit properti (SA)', description_en: 'Edit property (SA)' },
  { key: 'property:update_own', module: 'PROPERTY MANAGEMENT', description_id: 'Edit properti milik sendiri', description_en: 'Edit own property' },
  { key: 'property:delete', module: 'PROPERTY MANAGEMENT', description_id: 'Hapus properti (SA)', description_en: 'Delete property (SA)' },
  { key: 'property:delete_own', module: 'PROPERTY MANAGEMENT', description_id: 'Hapus properti milik sendiri', description_en: 'Delete own property' },
  { key: 'property:photo:upload', module: 'PROPERTY MANAGEMENT', description_id: 'Upload foto properti', description_en: 'Upload property photos' },
  { key: 'property:photo:delete', module: 'PROPERTY MANAGEMENT', description_id: 'Hapus foto properti', description_en: 'Delete property photos' },
  { key: 'property:facility:manage', module: 'PROPERTY MANAGEMENT', description_id: 'Kelola fasilitas properti', description_en: 'Manage property facilities' },
  // ROOM MANAGEMENT
  { key: 'room:create', module: 'ROOM MANAGEMENT', description_id: 'Buat kamar baru', description_en: 'Create new room' },
  { key: 'room:read', module: 'ROOM MANAGEMENT', description_id: 'Lihat semua kamar', description_en: 'View all rooms' },
  { key: 'room:read_own', module: 'ROOM MANAGEMENT', description_id: 'Lihat kamar properti sendiri', description_en: 'View own property rooms' },
  { key: 'room:read_assigned', module: 'ROOM MANAGEMENT', description_id: 'Lihat kamar properti yang di-assign', description_en: 'View assigned property rooms' },
  { key: 'room:read_self', module: 'ROOM MANAGEMENT', description_id: 'Lihat info kamar sendiri', description_en: 'View own room info' },
  { key: 'room:update', module: 'ROOM MANAGEMENT', description_id: 'Edit data kamar (SA)', description_en: 'Edit room (SA)' },
  { key: 'room:update_own', module: 'ROOM MANAGEMENT', description_id: 'Edit kamar milik sendiri', description_en: 'Edit own room' },
  { key: 'room:delete', module: 'ROOM MANAGEMENT', description_id: 'Hapus kamar (SA)', description_en: 'Delete room (SA)' },
  { key: 'room:delete_own', module: 'ROOM MANAGEMENT', description_id: 'Hapus kamar milik sendiri', description_en: 'Delete own room' },
  { key: 'room:photo:upload', module: 'ROOM MANAGEMENT', description_id: 'Upload foto kamar', description_en: 'Upload room photos' },
  { key: 'room:photo:delete', module: 'ROOM MANAGEMENT', description_id: 'Hapus foto kamar', description_en: 'Delete room photos' },
  { key: 'room:capacity:manage', module: 'ROOM MANAGEMENT', description_id: 'Atur kapasitas kamar', description_en: 'Manage room capacity' },
  { key: 'room:pricing:manage', module: 'ROOM MANAGEMENT', description_id: 'Atur harga kamar', description_en: 'Manage room pricing' },
  // TENANT MANAGEMENT
  { key: 'tenant:create', module: 'TENANT MANAGEMENT', description_id: 'Tambah penghuni baru', description_en: 'Add new tenant' },
  { key: 'tenant:read', module: 'TENANT MANAGEMENT', description_id: 'Lihat semua penghuni', description_en: 'View all tenants' },
  { key: 'tenant:read_own', module: 'TENANT MANAGEMENT', description_id: 'Lihat penghuni properti sendiri', description_en: 'View own property tenants' },
  { key: 'tenant:read_all_property', module: 'TENANT MANAGEMENT', description_id: 'Lihat penghuni semua properti (Security)', description_en: 'View tenants all properties (Security)' },
  { key: 'tenant:read_self', module: 'TENANT MANAGEMENT', description_id: 'Lihat data diri sendiri', description_en: 'View own tenant data' },
  { key: 'tenant:update', module: 'TENANT MANAGEMENT', description_id: 'Edit data penghuni (SA)', description_en: 'Edit tenant (SA)' },
  { key: 'tenant:update_own', module: 'TENANT MANAGEMENT', description_id: 'Edit penghuni properti sendiri', description_en: 'Edit own property tenant' },
  { key: 'tenant:delete', module: 'TENANT MANAGEMENT', description_id: 'Hapus penghuni (SA)', description_en: 'Delete tenant (SA)' },
  { key: 'tenant:delete_own', module: 'TENANT MANAGEMENT', description_id: 'Hapus penghuni properti sendiri', description_en: 'Delete own property tenant' },
  { key: 'tenant:checkin', module: 'TENANT MANAGEMENT', description_id: 'Proses check-in', description_en: 'Process check-in' },
  { key: 'tenant:checkout', module: 'TENANT MANAGEMENT', description_id: 'Proses check-out', description_en: 'Process check-out' },
  { key: 'tenant:photo:upload', module: 'TENANT MANAGEMENT', description_id: 'Upload foto/dokumen penghuni', description_en: 'Upload tenant documents' },
  { key: 'tenant:blacklist:manage', module: 'TENANT MANAGEMENT', description_id: 'Blacklist penghuni', description_en: 'Manage tenant blacklist' },
  // PAYMENT
  { key: 'payment:scheme:manage', module: 'PAYMENT & BILLING', description_id: 'Atur skema pembayaran', description_en: 'Manage payment scheme' },
  { key: 'payment:invoice:read', module: 'PAYMENT & BILLING', description_id: 'Lihat semua invoice', description_en: 'View all invoices' },
  { key: 'payment:invoice:read_own', module: 'PAYMENT & BILLING', description_id: 'Lihat invoice properti sendiri', description_en: 'View own property invoices' },
  { key: 'payment:invoice:read_self', module: 'PAYMENT & BILLING', description_id: 'Lihat invoice sendiri', description_en: 'View own invoices' },
  { key: 'payment:invoice:generate', module: 'PAYMENT & BILLING', description_id: 'Generate invoice manual', description_en: 'Generate invoice manually' },
  { key: 'payment:qris:pay', module: 'PAYMENT & BILLING', description_id: 'Bayar via QRIS', description_en: 'Pay via QRIS' },
  { key: 'payment:manual:confirm', module: 'PAYMENT & BILLING', description_id: 'Konfirmasi pembayaran manual', description_en: 'Confirm manual payment' },
  { key: 'payment:deposit:manage', module: 'PAYMENT & BILLING', description_id: 'Kelola deposit', description_en: 'Manage deposit' },
  // EXPENSE
  { key: 'expense:create', module: 'EXPENSE MANAGEMENT', description_id: 'Tambah pengeluaran', description_en: 'Add expense' },
  { key: 'expense:read', module: 'EXPENSE MANAGEMENT', description_id: 'Lihat semua pengeluaran', description_en: 'View all expenses' },
  { key: 'expense:read_own', module: 'EXPENSE MANAGEMENT', description_id: 'Lihat pengeluaran sendiri', description_en: 'View own expenses' },
  { key: 'expense:update', module: 'EXPENSE MANAGEMENT', description_id: 'Edit pengeluaran (SA)', description_en: 'Edit expense (SA)' },
  { key: 'expense:update_own', module: 'EXPENSE MANAGEMENT', description_id: 'Edit pengeluaran sendiri', description_en: 'Edit own expense' },
  { key: 'expense:delete', module: 'EXPENSE MANAGEMENT', description_id: 'Hapus pengeluaran (SA)', description_en: 'Delete expense (SA)' },
  { key: 'expense:delete_own', module: 'EXPENSE MANAGEMENT', description_id: 'Hapus pengeluaran sendiri', description_en: 'Delete own expense' },
  { key: 'expense:category:manage', module: 'EXPENSE MANAGEMENT', description_id: 'Kelola kategori pengeluaran', description_en: 'Manage expense categories' },
  // NOTIFICATION
  { key: 'notification:scheme:manage', module: 'NOTIFICATION', description_id: 'Kelola skema notifikasi', description_en: 'Manage notification scheme' },
  { key: 'notification:broadcast:send', module: 'NOTIFICATION', description_id: 'Kirim broadcast', description_en: 'Send broadcast' },
  { key: 'notification:read_own', module: 'NOTIFICATION', description_id: 'Lihat notifikasi sendiri', description_en: 'View own notifications' },
  { key: 'notification:mark_read', module: 'NOTIFICATION', description_id: 'Tandai notifikasi dibaca', description_en: 'Mark notification as read' },
  // PACKAGE
  { key: 'package:create', module: 'PACKAGE MANAGEMENT', description_id: 'Input paket masuk', description_en: 'Record incoming package' },
  { key: 'package:read', module: 'PACKAGE MANAGEMENT', description_id: 'Lihat semua paket', description_en: 'View all packages' },
  { key: 'package:read_own', module: 'PACKAGE MANAGEMENT', description_id: 'Lihat paket properti sendiri', description_en: 'View own property packages' },
  { key: 'package:read_assigned', module: 'PACKAGE MANAGEMENT', description_id: 'Lihat paket properti yang di-assign', description_en: 'View assigned property packages' },
  { key: 'package:read_self', module: 'PACKAGE MANAGEMENT', description_id: 'Lihat paket milik sendiri', description_en: 'View own packages' },
  { key: 'package:update', module: 'PACKAGE MANAGEMENT', description_id: 'Update status paket', description_en: 'Update package status' },
  { key: 'package:notify', module: 'PACKAGE MANAGEMENT', description_id: 'Kirim notifikasi paket', description_en: 'Send package notification' },
  // VISITOR
  { key: 'visitor:create', module: 'VISITOR LOG', description_id: 'Input tamu masuk', description_en: 'Record visitor' },
  { key: 'visitor:read', module: 'VISITOR LOG', description_id: 'Lihat semua log tamu', description_en: 'View all visitor logs' },
  { key: 'visitor:read_own', module: 'VISITOR LOG', description_id: 'Lihat log tamu properti sendiri', description_en: 'View own property visitor logs' },
  { key: 'visitor:read_assigned', module: 'VISITOR LOG', description_id: 'Lihat log tamu properti yang di-assign', description_en: 'View assigned visitor logs' },
  { key: 'visitor:update', module: 'VISITOR LOG', description_id: 'Update log tamu', description_en: 'Update visitor log' },
  { key: 'visitor:delete', module: 'VISITOR LOG', description_id: 'Hapus log tamu', description_en: 'Delete visitor log' },
  // REPORT
  { key: 'report:financial:read', module: 'REPORT & ANALYTICS', description_id: 'Lihat laporan keuangan', description_en: 'View financial report' },
  { key: 'report:financial:export', module: 'REPORT & ANALYTICS', description_id: 'Export laporan keuangan', description_en: 'Export financial report' },
  { key: 'report:occupancy:read', module: 'REPORT & ANALYTICS', description_id: 'Lihat laporan hunian', description_en: 'View occupancy report' },
  { key: 'report:tenant:read', module: 'REPORT & ANALYTICS', description_id: 'Lihat laporan penghuni', description_en: 'View tenant report' },
  { key: 'report:platform:read', module: 'REPORT & ANALYTICS', description_id: 'Lihat laporan platform', description_en: 'View platform report' },
  // SUBSCRIPTION
  { key: 'subscription:plan:manage', module: 'SUBSCRIPTION BILLING', description_id: 'Kelola paket subscription', description_en: 'Manage subscription plans' },
  { key: 'subscription:billing:read', module: 'SUBSCRIPTION BILLING', description_id: 'Lihat semua billing', description_en: 'View all billing' },
  { key: 'subscription:invoice:generate', module: 'SUBSCRIPTION BILLING', description_id: 'Buat & tagih invoice langganan owner', description_en: 'Generate & charge owner subscription invoice' },
  { key: 'subscription:billing:read_own', module: 'SUBSCRIPTION BILLING', description_id: 'Lihat billing sendiri', description_en: 'View own billing' },
  { key: 'subscription:billing:pay', module: 'SUBSCRIPTION BILLING', description_id: 'Bayar tagihan subscription', description_en: 'Pay subscription invoice' },
  { key: 'subscription:owner:suspend', module: 'SUBSCRIPTION BILLING', description_id: 'Suspend Owner', description_en: 'Suspend Owner' },
  { key: 'subscription:owner:activate', module: 'SUBSCRIPTION BILLING', description_id: 'Aktifkan kembali Owner', description_en: 'Reactivate Owner' },
  { key: 'subscription:owner:manage', module: 'SUBSCRIPTION BILLING', description_id: 'Ubah langganan owner tanpa menagih', description_en: 'Change owner subscription without billing' },
  { key: 'subscription:discount:manage', module: 'SUBSCRIPTION BILLING', description_id: 'Atur diskon tahunan', description_en: 'Manage yearly discount' },
  // OPTIONAL FEATURES
  { key: 'feature:blacklist:toggle', module: 'OPTIONAL FEATURES', description_id: 'Toggle fitur blacklist', description_en: 'Toggle blacklist feature' },
  { key: 'feature:deposit:toggle', module: 'OPTIONAL FEATURES', description_id: 'Toggle fitur deposit', description_en: 'Toggle deposit feature' },
  { key: 'feature:review:toggle', module: 'OPTIONAL FEATURES', description_id: 'Toggle fitur review', description_en: 'Toggle review feature' },
  { key: 'feature:package:toggle', module: 'OPTIONAL FEATURES', description_id: 'Toggle fitur paket', description_en: 'Toggle package feature' },
  { key: 'review:create', module: 'OPTIONAL FEATURES', description_id: 'Buat review kamar', description_en: 'Create room review' },
  { key: 'review:read', module: 'OPTIONAL FEATURES', description_id: 'Lihat semua review', description_en: 'View all reviews' },
  { key: 'review:delete', module: 'OPTIONAL FEATURES', description_id: 'Hapus review', description_en: 'Delete review' },
  // AUTH
  { key: 'auth:login', module: 'AUTHENTICATION', description_id: 'Login ke sistem', description_en: 'Login to system' },
  { key: 'auth:logout', module: 'AUTHENTICATION', description_id: 'Logout dari sistem', description_en: 'Logout from system' },
  { key: 'auth:refresh_token', module: 'AUTHENTICATION', description_id: 'Refresh access token', description_en: 'Refresh access token' },
  { key: 'auth:reset_password', module: 'AUTHENTICATION', description_id: 'Reset password via email', description_en: 'Reset password via email' },
  { key: 'auth:permission:manage', module: 'AUTHENTICATION', description_id: 'Kelola permission user', description_en: 'Manage user permissions' },
];

const seedPermissions = async () => {
  console.log('Seeding permissions...');
  for (const perm of permissions) {
    await Permission.findOneAndUpdate({ key: perm.key }, perm, { upsert: true, new: true });
  }
  console.log(`✓ ${permissions.length} permissions seeded.`);
};

module.exports = { seedPermissions, permissions };
