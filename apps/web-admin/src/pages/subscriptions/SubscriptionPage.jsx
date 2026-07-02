import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Receipt, Copy, ExternalLink, Package, SlidersHorizontal } from 'lucide-react';
import api from '../../services/api';
import { getPlans, generateOwnerInvoice, updateOwnerSubscription } from '../../services/subscription.service';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Pagination from '../../components/common/Pagination';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { formatCurrency, formatDate, SUBSCRIPTION_STATUS } from '../../utils/constants';
import toast from 'react-hot-toast';

export default function SubscriptionPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  // State modal tagih QRIS
  const [billTarget, setBillTarget] = useState(null); // row subscription owner yang ditagih
  const [planId, setPlanId] = useState('');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [chargeResult, setChargeResult] = useState(null); // { invoice, redirect_url }

  // State modal ubah langganan (tanpa menagih)
  const [editTarget, setEditTarget] = useState(null);
  const [editPlanId, setEditPlanId] = useState('');
  const [editCycle, setEditCycle] = useState('monthly');
  const [editStatus, setEditStatus] = useState('active');
  const [editPeriodEnd, setEditPeriodEnd] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['subscriptions', page],
    queryFn: async () => {
      const { data } = await api.get('/subscriptions', { params: { page, limit: 10 } });
      return data;
    },
  });

  const { data: plans } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async () => { const { data } = await getPlans(); return data.data; },
  });

  const suspendMutation = useMutation({
    mutationFn: (id) => api.patch(`/subscriptions/${id}/suspend`),
    onSuccess: () => { qc.invalidateQueries(['subscriptions']); toast.success('Owner disuspend.'); },
    onError: () => toast.error('Gagal suspend owner.'),
  });

  const activateMutation = useMutation({
    mutationFn: (id) => api.patch(`/subscriptions/${id}/activate`),
    onSuccess: () => { qc.invalidateQueries(['subscriptions']); toast.success('Owner diaktifkan kembali.'); },
    onError: () => toast.error('Gagal mengaktifkan owner.'),
  });

  const chargeMutation = useMutation({
    mutationFn: ({ ownerId, plan_id, billing_cycle }) => generateOwnerInvoice(ownerId, { plan_id, billing_cycle }),
    onSuccess: ({ data }) => {
      setChargeResult(data.data);
      qc.invalidateQueries(['subscriptions']);
      toast.success('Invoice langganan dibuat.');
    },
    onError: (err) => toast.error(err?.response?.data?.error?.message || 'Gagal membuat tagihan.'),
  });

  const editMutation = useMutation({
    mutationFn: ({ ownerId, payload }) => updateOwnerSubscription(ownerId, payload),
    onSuccess: () => {
      qc.invalidateQueries(['subscriptions']);
      toast.success('Langganan owner diperbarui.');
      closeEditModal();
    },
    onError: (err) => toast.error(err?.response?.data?.error?.message || 'Gagal memperbarui langganan.'),
  });

  const toDateInput = (v) => (v ? new Date(v).toISOString().slice(0, 10) : '');

  const openEditModal = (row) => {
    setEditTarget(row);
    setEditPlanId(row.plan_id?._id || '');
    setEditCycle(row.billing_cycle || 'monthly');
    setEditStatus(row.status || 'active');
    setEditPeriodEnd(toDateInput(row.current_period_end));
  };

  const closeEditModal = () => setEditTarget(null);

  const openBillModal = (row) => {
    setBillTarget(row);
    setPlanId(row.plan_id?._id || '');
    setBillingCycle(row.billing_cycle || 'monthly');
    setChargeResult(null);
  };

  const closeBillModal = () => {
    setBillTarget(null);
    setChargeResult(null);
  };

  const copyLink = (url) => {
    navigator.clipboard.writeText(url).then(() => toast.success('Link pembayaran disalin.'));
  };

  const columns = [
    { key: 'owner_id', label: 'Owner', render: (v) => (
      <div>
        <p className="font-medium text-text-primary">{v?.full_name}</p>
        <p className="text-xs text-text-muted">{v?.email}</p>
      </div>
    )},
    { key: 'plan_id', label: 'Plan', render: (v) => (
      v ? <Badge variant="primary">{v?.name}</Badge> : <span className="text-xs text-text-muted">-</span>
    )},
    { key: 'billing_cycle', label: 'Siklus', render: (v) => v === 'yearly' ? 'Tahunan' : 'Bulanan' },
    { key: 'current_period_end', label: 'Jatuh Tempo', render: (v) => formatDate(v) },
    { key: 'status', label: 'Status', width: 100, render: (v) => {
      const s = SUBSCRIPTION_STATUS[v] || SUBSCRIPTION_STATUS.cancelled;
      const variant = v === 'active' ? 'success' : v === 'suspended' ? 'danger' : v === 'trial' ? 'warning' : 'default';
      const label = v === 'trial' ? 'Trial' : s.label;
      return <Badge variant={variant}>{label}</Badge>;
    }},
    { key: '_id', label: 'Aksi', width: 300, align: 'right', render: (_, row) => (
      <div className="flex items-center justify-end gap-1">
        <Button size="sm" variant="ghost" icon={SlidersHorizontal} onClick={() => openEditModal(row)}>
          Ubah
        </Button>
        <Button size="sm" variant="ghost" icon={Receipt} onClick={() => openBillModal(row)}>
          Tagih
        </Button>
        {row.status === 'suspended' ? (
          <Button size="sm" variant="secondary" onClick={() => activateMutation.mutate(row.owner_id?._id)}>
            Aktifkan
          </Button>
        ) : (
          <Button size="sm" variant="danger" onClick={() => { if (confirm('Suspend owner ini?')) suspendMutation.mutate(row.owner_id?._id); }}>
            Suspend
          </Button>
        )}
      </div>
    )},
  ];

  const subs = data?.data || [];
  const meta = data?.meta || { total_pages: 1 };

  return (
    <div className="animate-in">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Subscription</h1>
          <p className="text-sm text-text-muted">{data?.meta?.total ?? 0} subscription</p>
        </div>
        <Button variant="secondary" icon={Package} onClick={() => navigate('/subscriptions/plans')}>
          Kelola Paket
        </Button>
      </div>

      <Table columns={columns} data={subs} loading={isLoading} emptyMessage="Belum ada data subscription." />
      <Pagination page={page} totalPages={meta.total_pages} onPageChange={setPage} />

      <Modal
        isOpen={!!billTarget}
        onClose={closeBillModal}
        title={chargeResult ? 'Tagihan QRIS Dibuat' : 'Buat Tagihan Langganan'}
        footer={
          chargeResult ? (
            <Button variant="secondary" onClick={closeBillModal}>Tutup</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={closeBillModal}>Batal</Button>
              <Button
                loading={chargeMutation.isPending}
                disabled={!planId}
                onClick={() => chargeMutation.mutate({ ownerId: billTarget.owner_id?._id, plan_id: planId, billing_cycle: billingCycle })}
              >
                Buat & Tagih QRIS
              </Button>
            </>
          )
        }
      >
        {!chargeResult ? (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-text-primary">{billTarget?.owner_id?.full_name}</p>
              <p className="text-xs text-text-muted">{billTarget?.owner_id?.email}</p>
            </div>

            {(plans || []).length === 0 ? (
              <div className="rounded-md border border-status-warning/30 bg-status-warning-bg px-4 py-3">
                <p className="text-sm text-text-primary font-medium">Belum ada paket langganan.</p>
                <p className="text-xs text-text-muted mt-0.5 mb-2">Buat paket terlebih dahulu sebelum menagih owner.</p>
                <Button size="sm" icon={Package} onClick={() => navigate('/subscriptions/plans')}>Buat Paket</Button>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Paket</label>
                <select
                  value={planId}
                  onChange={(e) => setPlanId(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-border text-sm bg-white focus:outline-none focus:border-primary"
                >
                  <option value="">Pilih paket...</option>
                  {plans.map((p) => (
                    <option key={p._id} value={p._id}>{p.name} - {formatCurrency(p.base_price_monthly)}/bln</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Siklus Penagihan</label>
              <div className="grid grid-cols-2 gap-2">
                {['monthly', 'yearly'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBillingCycle(c)}
                    className={`h-10 rounded-md border text-sm font-medium transition-colors ${billingCycle === c ? 'border-primary bg-primary-light text-primary' : 'border-border text-text-secondary hover:border-primary'}`}
                  >
                    {c === 'monthly' ? 'Bulanan' : 'Tahunan'}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-text-muted">
              Tagihan dihitung berdasarkan pemakaian aktual owner (properti, kamar, penghuni). Owner akan menerima notifikasi & link pembayaran QRIS.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Nomor Invoice</span>
              <span className="text-sm font-mono text-text-primary">{chargeResult.invoice?.invoice_number}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-muted">Total Tagihan</span>
              <span className="text-lg font-semibold text-text-primary">{formatCurrency(chargeResult.invoice?.total_amount)}</span>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Link Pembayaran QRIS (Midtrans)</label>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={chargeResult.redirect_url || ''}
                  className="flex-1 h-10 px-3 rounded-md border border-border text-xs bg-surface text-text-secondary focus:outline-none"
                />
                <Button size="sm" variant="ghost" icon={Copy} onClick={() => copyLink(chargeResult.redirect_url)} />
                <Button size="sm" variant="secondary" icon={ExternalLink} onClick={() => window.open(chargeResult.redirect_url, '_blank')}>
                  Buka
                </Button>
              </div>
              <p className="text-xs text-text-muted mt-2">
                Bagikan link ini ke owner untuk membayar. Akun owner aktif otomatis setelah pembayaran dikonfirmasi.
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Ubah Langganan (tanpa menagih) */}
      <Modal
        isOpen={!!editTarget}
        onClose={closeEditModal}
        title="Ubah Langganan Owner"
        footer={
          <>
            <Button variant="ghost" onClick={closeEditModal}>Batal</Button>
            <Button
              loading={editMutation.isPending}
              onClick={() => editMutation.mutate({
                ownerId: editTarget.owner_id?._id,
                payload: {
                  plan_id: editPlanId || null,
                  billing_cycle: editCycle,
                  status: editStatus,
                  current_period_end: editPeriodEnd || undefined,
                },
              })}
            >
              Simpan Perubahan
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-text-primary">{editTarget?.owner_id?.full_name}</p>
            <p className="text-xs text-text-muted">{editTarget?.owner_id?.email}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Paket</label>
            <select
              value={editPlanId}
              onChange={(e) => setEditPlanId(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-border text-sm bg-white focus:outline-none focus:border-primary"
            >
              <option value="">Tanpa paket</option>
              {(plans || []).map((p) => (
                <option key={p._id} value={p._id}>{p.name} - {formatCurrency(p.base_price_monthly)}/bln</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Siklus Penagihan</label>
            <div className="grid grid-cols-2 gap-2">
              {['monthly', 'yearly'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setEditCycle(c)}
                  className={`h-10 rounded-md border text-sm font-medium transition-colors ${editCycle === c ? 'border-primary bg-primary-light text-primary' : 'border-border text-text-secondary hover:border-primary'}`}
                >
                  {c === 'monthly' ? 'Bulanan' : 'Tahunan'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Status</label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-border text-sm bg-white focus:outline-none focus:border-primary"
            >
              <option value="active">Aktif</option>
              <option value="trial">Trial</option>
              <option value="suspended">Suspend</option>
              <option value="expired">Expired</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Berlaku Hingga</label>
            <input
              type="date"
              value={editPeriodEnd}
              onChange={(e) => setEditPeriodEnd(e.target.value)}
              className="w-full h-10 px-3 rounded-md border border-border text-sm bg-white focus:outline-none focus:border-primary"
            />
            <p className="text-xs text-text-muted mt-1.5">
              Mengubah langganan secara langsung tanpa membuat tagihan. Status "Aktif"/"Trial" akan membuka kembali akun owner; "Suspend" akan memblokir akses.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
