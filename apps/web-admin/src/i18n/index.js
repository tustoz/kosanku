import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const id = {
  translation: {
    nav: {
      dashboard: 'Dashboard',
      owners: 'Kelola Owner',
      properties: 'Kelola Properti',
      permissions: 'Manajemen Permission',
      subscriptions: 'Subscription & Billing',
      reports: 'Laporan Platform',
      audit_logs: 'Log Aktivitas',
      settings: 'Pengaturan',
    },
    common: {
      save: 'Simpan',
      cancel: 'Batal',
      delete: 'Hapus',
      edit: 'Edit',
      add: 'Tambah',
      search: 'Cari...',
      loading: 'Memuat...',
      no_data: 'Tidak ada data',
      confirm_delete: 'Hapus data ini? Aksi tidak bisa dibatalkan.',
      yes_delete: 'Ya, Hapus',
    },
    auth: {
      login: 'Masuk',
      email: 'Email',
      password: 'Password',
      forgot_password: 'Lupa password?',
      welcome_back: 'Selamat datang kembali',
      subtitle: 'Masuk ke akun Kosanku Anda',
    },
  },
};

const en = {
  translation: {
    nav: {
      dashboard: 'Dashboard',
      owners: 'Manage Owners',
      properties: 'Manage Properties',
      permissions: 'Permission Management',
      subscriptions: 'Subscription & Billing',
      reports: 'Platform Reports',
      audit_logs: 'Activity Logs',
      settings: 'Settings',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      search: 'Search...',
      loading: 'Loading...',
      no_data: 'No data found',
      confirm_delete: 'Delete this data? This action cannot be undone.',
      yes_delete: 'Yes, Delete',
    },
    auth: {
      login: 'Sign In',
      email: 'Email',
      password: 'Password',
      forgot_password: 'Forgot password?',
      welcome_back: 'Welcome back',
      subtitle: 'Sign in to your Kosanku account',
    },
  },
};

i18n.use(initReactI18next).init({
  resources: { id, en },
  lng: 'id',
  fallbackLng: 'id',
  interpolation: { escapeValue: false },
});

export default i18n;
