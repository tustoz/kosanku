import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart2, TrendingUp, TrendingDown, Users, Building2 } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/constants';

const MetricCard = ({ label, value, icon: Icon, trend, trendLabel }) => (
  <div className="bg-surface border border-border rounded-xl p-5 shadow-card">
    <div className="flex items-start justify-between mb-3">
      <div className="h-10 w-10 rounded-lg bg-primary-light flex items-center justify-center">
        <Icon size={20} className="text-primary" />
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 text-xs font-semibold ${trend >= 0 ? 'text-status-success' : 'text-status-danger'}`}>
          {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {trendLabel}
        </div>
      )}
    </div>
    <p className="text-xs text-text-muted font-semibold uppercase tracking-wide">{label}</p>
    <p className="text-2xl font-semibold text-text-primary mt-1">{value}</p>
  </div>
);

export default function ReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['platform-report'],
    queryFn: async () => {
      const { data } = await api.get('/reports/platform');
      return data.data;
    },
  });

  const report = data || {};

  return (
    <div className="animate-in">
      <div className="mb-8">
        <h1 className="text-[28px] font-semibold text-text-primary">Laporan Platform</h1>
        <p className="text-sm text-text-muted mt-1">Statistik agregat seluruh platform Kosanku</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <MetricCard icon={Users} label="Total Owner Aktif" value={isLoading ? '—' : report.active_owners ?? 0} />
        <MetricCard icon={Building2} label="Total Properti" value={isLoading ? '—' : report.total_properties ?? 0} />
        <MetricCard icon={Users} label="Penghuni Aktif" value={isLoading ? '—' : (report.total_active_tenants ?? 0).toLocaleString('id-ID')} />
        <MetricCard icon={TrendingUp} label="Revenue Bulan Ini" value={isLoading ? '—' : formatCurrency(report.revenue_this_month ?? 0)} />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-xl p-6 shadow-card">
          <h3 className="text-base font-semibold text-text-primary mb-4">Ringkasan Owner</h3>
          <div className="space-y-3">
            {[
              { label: 'Total Owner', value: report.total_owners ?? 0 },
              { label: 'Owner Aktif', value: report.active_owners ?? 0 },
              { label: 'Owner Suspend', value: report.suspended_owners ?? 0 },
              { label: 'Owner Baru Bulan Ini', value: report.new_owners_this_month ?? 0 },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="text-sm text-text-secondary">{label}</span>
                <span className="text-sm font-semibold text-text-primary">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-6 shadow-card">
          <h3 className="text-base font-semibold text-text-primary mb-4">Ringkasan Platform</h3>
          <div className="space-y-3">
            {[
              { label: 'Total Properti', value: report.total_properties ?? 0 },
              { label: 'Total Kamar', value: report.total_rooms ?? 0 },
              { label: 'Penghuni Aktif', value: (report.total_active_tenants ?? 0).toLocaleString('id-ID') },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="text-sm text-text-secondary">{label}</span>
                <span className="text-sm font-semibold text-text-primary">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
