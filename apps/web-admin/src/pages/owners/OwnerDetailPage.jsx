import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, User, Building2, Shield, ShieldOff } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { formatCurrency, formatDate } from '../../utils/constants';
import useToast from '../../hooks/useToast';

export default function OwnerDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: owner, isLoading } = useQuery({
    queryKey: ['owner', id],
    queryFn: async () => {
      const { data } = await api.get(`/users/owners/${id}`);
      return data.data;
    },
  });

  const { data: sub } = useQuery({
    queryKey: ['owner-subscription', id],
    queryFn: async () => {
      const { data } = await api.get(`/subscriptions/${id}`);
      return data.data;
    },
  });

  const suspendMutation = useMutation({
    mutationFn: () => api.patch(`/users/owners/${id}/suspend`, { suspend: !owner?.is_suspended }),
    onSuccess: () => {
      toast.success(owner?.is_suspended ? 'Owner berhasil diaktifkan.' : 'Owner berhasil disuspend.');
      queryClient.invalidateQueries({ queryKey: ['owner', id] });
    },
    onError: () => toast.error('Gagal memperbarui status owner.'),
  });

  if (isLoading) {
    return <div className="animate-in"><div className="h-8 w-48 bg-surface rounded shimmer mb-6" /></div>;
  }

  return (
    <div className="animate-in">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/owners" className="flex items-center gap-1 text-sm text-text-muted hover:text-primary transition-colors">
          <ChevronLeft size={16} /> Daftar Owner
        </Link>
      </div>

      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-primary-light flex items-center justify-center">
            <User size={24} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-text-primary">{owner?.full_name}</h1>
            <p className="text-sm text-text-muted">{owner?.email}</p>
          </div>
          <Badge variant={owner?.is_suspended ? 'danger' : owner?.is_active ? 'success' : 'warning'}>
            {owner?.is_suspended ? 'Suspend' : owner?.is_active ? 'Aktif' : 'Nonaktif'}
          </Badge>
        </div>
        <Button
          variant={owner?.is_suspended ? 'primary' : 'danger'}
          icon={owner?.is_suspended ? Shield : ShieldOff}
          onClick={() => suspendMutation.mutate()}
          loading={suspendMutation.isPending}
        >
          {owner?.is_suspended ? 'Aktifkan' : 'Suspend'}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
            <User size={16} /> Informasi Owner
          </h2>
          <dl className="space-y-3">
            <div className="flex justify-between text-sm">
              <dt className="text-text-muted">Telepon</dt>
              <dd className="text-text-primary font-medium">{owner?.phone || '-'}</dd>
            </div>
            <div className="flex justify-between text-sm">
              <dt className="text-text-muted">Bahasa</dt>
              <dd className="text-text-primary font-medium">{owner?.language_preference === 'en' ? 'English' : 'Indonesia'}</dd>
            </div>
            <div className="flex justify-between text-sm">
              <dt className="text-text-muted">Bergabung</dt>
              <dd className="text-text-primary font-medium">{formatDate(owner?.created_at)}</dd>
            </div>
            <div className="flex justify-between text-sm">
              <dt className="text-text-muted">Login Terakhir</dt>
              <dd className="text-text-primary font-medium">{formatDate(owner?.last_login_at) || '-'}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Building2 size={16} /> Subscription
          </h2>
          {sub ? (
            <dl className="space-y-3">
              <div className="flex justify-between text-sm">
                <dt className="text-text-muted">Status</dt>
                <dd>
                  <Badge variant={sub.status === 'active' ? 'success' : 'danger'}>
                    {sub.status === 'active' ? 'Aktif' : sub.status}
                  </Badge>
                </dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-text-muted">Siklus</dt>
                <dd className="text-text-primary font-medium">{sub.billing_cycle === 'yearly' ? 'Tahunan' : 'Bulanan'}</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-text-muted">Properti</dt>
                <dd className="text-text-primary font-medium">{sub.current_property_count}</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-text-muted">Penghuni Aktif</dt>
                <dd className="text-text-primary font-medium">{sub.current_tenant_count}</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-text-muted">Periode Berakhir</dt>
                <dd className="text-text-primary font-medium">{formatDate(sub.current_period_end)}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-text-muted">Belum ada subscription aktif.</p>
          )}
        </div>
      </div>
    </div>
  );
}
