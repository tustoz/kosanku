export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  OWNER: 'owner',
  SECURITY: 'security',
  TENANT: 'tenant',
};

export const INVOICE_STATUS = {
  draft: { label: 'Draft', color: 'text-text-muted bg-surface' },
  sent: { label: 'Terkirim', color: 'text-status-info bg-status-info-bg' },
  paid: { label: 'Lunas', color: 'text-status-success bg-status-success-bg' },
  overdue: { label: 'Terlambat', color: 'text-status-warning bg-status-warning-bg' },
  cancelled: { label: 'Dibatalkan', color: 'text-text-muted bg-surface' },
};

export const SUBSCRIPTION_STATUS = {
  active: { label: 'Aktif', color: 'text-status-success bg-status-success-bg' },
  suspended: { label: 'Suspend', color: 'text-status-danger bg-status-danger-bg' },
  expired: { label: 'Expired', color: 'text-text-muted bg-surface' },
  cancelled: { label: 'Dibatalkan', color: 'text-text-muted bg-surface' },
};

export const ROOM_STATUS = {
  available: { label: 'Tersedia', color: 'text-status-success bg-status-success-bg' },
  occupied: { label: 'Terisi', color: 'text-status-info bg-status-info-bg' },
  full: { label: 'Penuh', color: 'text-status-danger bg-status-danger-bg' },
  maintenance: { label: 'Maintenance', color: 'text-status-warning bg-status-warning-bg' },
};

export const formatCurrency = (amount) => {
  if (amount == null) return 'Rp 0';
  return `Rp ${Number(amount).toLocaleString('id-ID')}`;
};

export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};
