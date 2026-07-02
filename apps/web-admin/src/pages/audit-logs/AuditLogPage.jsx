import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import Table from '../../components/common/Table';
import Pagination from '../../components/common/Pagination';
import { formatDate } from '../../utils/constants';

export default function AuditLogPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['audit-logs', page],
    queryFn: async () => {
      const { data } = await api.get('/audit-logs', { params: { page, limit: 20 } });
      return data;
    },
  });

  const columns = [
    { key: 'created_at', label: 'Waktu', width: 160, render: (v) => (
      <span className="text-xs font-mono text-text-muted">{new Date(v).toLocaleString('id-ID')}</span>
    )},
    { key: 'actor_id', label: 'Aktor', render: (v) => (
      <div>
        <p className="text-sm font-medium text-text-primary">{v?.full_name || '-'}</p>
        <p className="text-xs text-text-muted">{v?.role}</p>
      </div>
    )},
    { key: 'action', label: 'Aksi', render: (v) => (
      <code className="text-xs bg-surface border border-border rounded px-2 py-1 font-mono">{v}</code>
    )},
    { key: 'resource_type', label: 'Resource', render: (v) => <span className="text-sm text-text-secondary">{v}</span> },
    { key: 'ip_address', label: 'IP', render: (v) => <span className="text-xs font-mono text-text-muted">{v || '-'}</span> },
  ];

  const logs = data?.data || [];
  const meta = data?.meta || { total_pages: 1 };

  return (
    <div className="animate-in">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-text-primary">Log Aktivitas</h1>
        <p className="text-sm text-text-muted">Riwayat semua aksi sensitif di platform</p>
      </div>

      <Table columns={columns} data={logs} loading={isLoading} emptyMessage="Belum ada log aktivitas." />
      <Pagination page={page} totalPages={meta.total_pages} onPageChange={setPage} />
    </div>
  );
}
