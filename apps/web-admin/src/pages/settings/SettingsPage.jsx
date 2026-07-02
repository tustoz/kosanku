import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { User, Globe, Lock, Info } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Alert from '../../components/common/Alert';
import { useAuth } from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';

function Section({ icon: Icon, title, description, children, className = '' }) {
  return (
    <div className={`bg-surface-raise-raised border border-border rounded-xl p-6 ${className}`}>
      <div className="flex items-start gap-3 mb-5">
        <div className="h-9 w-9 rounded-lg bg-primary-light flex items-center justify-center shrink-0">
          <Icon size={18} className="text-primary" />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-text-primary">
            {title}
          </h2>

          {description && (
            <p className="text-xs text-text-muted mt-0.5">
              {description}
            </p>
          )}
        </div>
      </div>

      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [language, setLanguage] = useState(user?.language_preference || 'id');
  const [pwd, setPwd] = useState({
    current_password: '',
    new_password: '',
    confirm: '',
  });
  const [pwdError, setPwdError] = useState('');

  const languageMutation = useMutation({
    mutationFn: (lang) =>
      api.patch('/users/me/language', {
        language_preference: lang,
      }),
    onSuccess: (_, lang) => {
      setLanguage(lang);
      toast.success('Bahasa berhasil diperbarui.');
    },
    onError: () => toast.error('Gagal memperbarui bahasa.'),
  });

  const passwordMutation = useMutation({
    mutationFn: () =>
      api.patch('/users/me/password', {
        current_password: pwd.current_password,
        new_password: pwd.new_password,
      }),
    onSuccess: () => {
      toast.success('Password berhasil diubah.');
      setPwd({
        current_password: '',
        new_password: '',
        confirm: '',
      });
      setPwdError('');
    },
    onError: (err) => {
      setPwdError(
        err?.response?.data?.error?.message || 'Gagal mengubah password.'
      );
    },
  });

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPwdError('');

    if (pwd.new_password !== pwd.confirm) {
      setPwdError('Konfirmasi password tidak cocok.');
      return;
    }

    if (
      pwd.new_password.length < 8 ||
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(pwd.new_password)
    ) {
      setPwdError(
        'Password minimal 8 karakter dengan huruf besar, kecil, dan angka.'
      );
      return;
    }

    passwordMutation.mutate();
  };

  return (
    <div className="animate-in w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary">
          Pengaturan
        </h1>
        <p className="text-sm text-text-muted">
          Kelola akun dan preferensi Super Admin
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        {/* Account */}
        <Section icon={User} title="Informasi Akun">
          <dl className="space-y-3">
            <div className="grid grid-cols-[120px_1fr] gap-3 text-sm">
              <dt className="text-text-muted">Nama</dt>
              <dd className="text-text-primary font-medium text-right truncate">
                {user?.full_name || '—'}
              </dd>
            </div>

            <div className="grid grid-cols-[120px_1fr] gap-3 text-sm">
              <dt className="text-text-muted">Email</dt>
              <dd className="text-text-primary font-medium text-right truncate">
                {user?.email || '—'}
              </dd>
            </div>

            <div className="grid grid-cols-[120px_1fr] gap-3 text-sm">
              <dt className="text-text-muted">Role</dt>
              <dd className="text-right">
                <span className="text-xs font-semibold bg-primary-light text-primary px-2 py-0.5 rounded-pill">
                  {user?.role || 'super_admin'}
                </span>
              </dd>
            </div>
          </dl>
        </Section>

        {/* Language */}
        <Section
          icon={Globe}
          title="Bahasa"
          description="Pilih bahasa antarmuka"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              ['id', 'Indonesia'],
              ['en', 'English'],
            ].map(([code, label]) => (
              <button
                key={code}
                onClick={() => languageMutation.mutate(code)}
                disabled={languageMutation.isPending}
                className={`py-2.5 rounded-lg border text-sm font-semibold transition-colors
                  ${
                    language === code
                      ? 'bg-primary-light border-primary text-primary'
                      : 'bg-surface-raise border-border text-text-secondary hover:border-primary'
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Section>

        {/* Password */}
        <Section
          icon={Lock}
          title="Ganti Password"
          description="Perbarui kata sandi akun Anda"
          className="xl:col-span-2"
        >
          <form onSubmit={handleChangePassword} className="space-y-4">
            {pwdError && <Alert variant="danger" message={pwdError} />}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">
                  Password Saat Ini
                </label>
                <Input
                  type="password"
                  value={pwd.current_password}
                  onChange={(e) =>
                    setPwd((p) => ({
                      ...p,
                      current_password: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">
                  Password Baru
                </label>
                <Input
                  type="password"
                  value={pwd.new_password}
                  onChange={(e) =>
                    setPwd((p) => ({
                      ...p,
                      new_password: e.target.value,
                    }))
                  }
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">
                  Konfirmasi Password Baru
                </label>
                <Input
                  type="password"
                  value={pwd.confirm}
                  onChange={(e) =>
                    setPwd((p) => ({
                      ...p,
                      confirm: e.target.value,
                    }))
                  }
                  required
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-xs text-text-muted">
                Minimal 8 karakter, mengandung huruf besar, huruf kecil, dan angka.
              </p>

              <Button type="submit" loading={passwordMutation.isPending}>
                Ubah Password
              </Button>
            </div>
          </form>
        </Section>

        {/* App info */}
        <Section icon={Info} title="Tentang Aplikasi" className="xl:col-span-2">
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-surface-raise p-4">
              <dt className="text-xs text-text-muted mb-1">Aplikasi</dt>
              <dd className="text-sm text-text-primary font-medium">
                Kosanku - Super Admin Dashboard
              </dd>
            </div>

            <div className="rounded-lg border border-border bg-surface-raise p-4">
              <dt className="text-xs text-text-muted mb-1">Versi</dt>
              <dd className="text-sm text-text-primary font-medium font-mono">
                1.0.0
              </dd>
            </div>
          </dl>
        </Section>
      </div>
    </div>
  );
}