import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { getPlans, deletePlan } from "../../services/subscription.service";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import Input from "../../components/common/Input";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { formatCurrency } from "../../utils/constants";
import useToast from "../../hooks/useToast";
import api from "../../services/api";

const PlanForm = ({ plan, onClose }) => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [form, setForm] = useState(
    plan || {
      name: "",
      description: "",
      base_price_monthly: "",
      price_per_property: "",
      price_per_room: "",
      price_per_tenant: "",
      base_property_quota: 1,
      base_room_quota: 10,
      base_tenant_quota: 15,
      yearly_discount_percent: 20,
      allow_overage: true,
      is_active: true,
    },
  );
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      if (plan?._id) {
        await api.patch(`/subscription-plans/${plan._id}`, form);
        toast.success("Plan berhasil diperbarui.");
      } else {
        await api.post("/subscription-plans", form);
        toast.success("Plan berhasil dibuat.");
      }
      queryClient.invalidateQueries({ queryKey: ["subscription-plans"] });
      onClose();
    } catch {
      toast.error("Gagal menyimpan plan.");
    } finally {
      setLoading(false);
    }
  };

  const field = (label, key, type = "text") => (
    <div>
      <label className="block text-sm font-semibold text-text-primary mb-1">
        {label}
      </label>
      <Input
        type={type}
        value={form[key] || ""}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
      />
    </div>
  );

  return (
    <div className="space-y-4">
      {field("Nama Plan", "name")}
      {field("Deskripsi", "description")}
      <div className="grid grid-cols-2 gap-4">
        {field("Base Price/Bulan (Rp)", "base_price_monthly", "number")}
        {field(
          "Biaya Tambahan per Properti (Rp)",
          "price_per_property",
          "number",
        )}
        {field("Biaya Tambahan per Kamar (Rp)", "price_per_room", "number")}
        {field(
          "Biaya Tambahan per Penghuni (Rp)",
          "price_per_tenant",
          "number",
        )}
        {field("Kuota Properti", "base_property_quota", "number")}
        {field("Kuota Kamar", "base_room_quota", "number")}
        {field("Kuota Penghuni", "base_tenant_quota", "number")}
        {field("Diskon Tahunan (%)", "yearly_discount_percent", "number")}
      </div>
      <label className="flex items-start gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={!!form.allow_overage}
          onChange={(e) =>
            setForm((f) => ({ ...f, allow_overage: e.target.checked }))
          }
          className="h-4 w-4 mt-0.5 accent-primary"
        />
        <span className="text-sm text-text-primary">
          Izinkan kelebihan kuota (overage)
          <span className="block text-xs text-text-muted">
            Jika dimatikan, owner diblokir & diminta upgrade saat kuota penuh
            (mis. paket Free).
          </span>
        </span>
      </label>
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={!!form.is_active}
          onChange={(e) =>
            setForm((f) => ({ ...f, is_active: e.target.checked }))
          }
          className="h-4 w-4 accent-primary"
        />
        <span className="text-sm text-text-primary">
          Paket aktif (bisa dipilih untuk berlangganan)
        </span>
      </label>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" onClick={onClose}>
          Batal
        </Button>
        <Button onClick={handleSave} loading={loading}>
          Simpan
        </Button>
      </div>
    </div>
  );
};

export default function PlanListPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [modalPlan, setModalPlan] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["subscription-plans", "all"],
    queryFn: async () => {
      const { data } = await getPlans({ all: true });
      return data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deletePlan(id),
    onSuccess: () => {
      toast.success("Plan berhasil dihapus.");
      queryClient.invalidateQueries({ queryKey: ["subscription-plans"] });
      setDeleteTarget(null);
    },
    onError: () => toast.error("Gagal menghapus plan."),
  });

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">
            Paket Subscription
          </h1>
          <p className="text-sm text-text-muted">
            Kelola plan langganan untuk Owner
          </p>
        </div>
        <Button
          icon={Plus}
          onClick={() => {
            setModalPlan(null);
            setShowModal(true);
          }}
        >
          Plan Baru
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {isLoading
          ? [1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[320px] bg-surface-raised border border-border rounded-md shimmer"
              />
            ))
          : data?.map((plan) => {
              const isFree = Number(plan.base_price_monthly || 0) === 0;

              return (
                <div
                  key={plan._id}
                  className="
          group bg-surface-raised border border-border rounded-2xl p-5
          transition-all duration-200 hover:-translate-y-0.5 hover:border-primary
        "
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-base font-semibold text-text-primary truncate">
                          {plan.name}
                        </p>

                        {plan.allow_overage && (
                          <span className="text-[10px] font-semibold text-primary bg-primary-light px-2 py-0.5 rounded-pill shrink-0">
                            Overage
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-text-muted mt-1 leading-relaxed line-clamp-2">
                        {plan.description ? `${plan.description} ` : ""}
                        Hingga{" "}
                        <span className="font-semibold text-text-primary">
                          {plan.base_property_quota}
                        </span>{" "}
                        properti,{" "}
                        <span className="font-semibold text-text-primary">
                          {plan.base_room_quota}
                        </span>{" "}
                        kamar, dan{" "}
                        <span className="font-semibold text-text-primary">
                          {plan.base_tenant_quota}
                        </span>{" "}
                        penghuni.
                      </p>
                    </div>

                    <Badge variant={plan.is_active ? "success" : "default"}>
                      {plan.is_active ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>

                  {/* Price */}
                  <div className="mt-6 pb-5 border-b border-border">
                    <p className="text-xs font-medium text-text-muted mb-1">
                      Harga bulanan
                    </p>

                    <div className="flex items-end gap-1">
                      <p className="text-3xl font-semibold tracking-tight text-text-primary">
                        {isFree
                          ? "Gratis"
                          : formatCurrency(plan.base_price_monthly)}
                      </p>

                      {!isFree && (
                        <span className="text-sm text-text-muted mb-1">
                          /bulan
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-3">
                      <span className="text-xs text-text-muted">
                        Diskon tahunan
                      </span>

                      <span className="text-xs font-semibold text-primary bg-primary-light px-2 py-0.5 rounded-pill">
                        {plan.yearly_discount_percent || 0}%
                      </span>
                    </div>
                  </div>

                  {/* Quotas */}
                  <div className="grid grid-cols-3 gap-2 mt-5">
                    <div className="bg-surface-raise border border-border rounded-xl p-3">
                      <p className="text-lg font-semibold text-text-primary">
                        {plan.base_property_quota}
                      </p>
                      <p className="text-[11px] text-text-muted mb-1">
                        Properti
                      </p>
                    </div>

                    <div className="bg-surface-raise border border-border rounded-xl p-3">
                      <p className="text-lg font-semibold text-text-primary">
                        {plan.base_room_quota}
                      </p>
                      <p className="text-[11px] text-text-muted mb-1">Kamar</p>
                    </div>

                    <div className="bg-surface-raise border border-border rounded-xl p-3">
                      <p className="text-lg font-semibold text-text-primary">
                        {plan.base_tenant_quota}
                      </p>
                      <p className="text-[11px] text-text-muted mb-1">
                        Penghuni
                      </p>
                    </div>
                  </div>

                  {/* Overage */}
                  <div className="mt-5 rounded-xl border border-border bg-surface-raise p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-semibold text-text-primary">
                        Biaya tambahan
                      </p>

                      <span className="text-[11px] text-text-muted">
                        per bulan
                      </span>
                    </div>

                    <dl className="space-y-2">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <dt className="text-text-muted">Per properti</dt>
                        <dd className="font-semibold text-text-primary">
                          {formatCurrency(plan.price_per_property || 0)}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-3 text-xs">
                        <dt className="text-text-muted">Per kamar</dt>
                        <dd className="font-semibold text-text-primary">
                          {formatCurrency(plan.price_per_room || 0)}
                        </dd>
                      </div>

                      <div className="flex items-center justify-between gap-3 text-xs">
                        <dt className="text-text-muted">Per penghuni</dt>
                        <dd className="font-semibold text-text-primary">
                          {formatCurrency(plan.price_per_tenant || 0)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-5 pt-5 border-t border-border">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Pencil}
                      onClick={() => {
                        setModalPlan(plan);
                        setShowModal(true);
                      }}
                    >
                      Edit
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Trash2}
                      onClick={() => setDeleteTarget(plan)}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
              );
            })}
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalPlan ? "Edit Plan" : "Buat Plan Baru"}
        size="md"
      >
        <PlanForm plan={modalPlan} onClose={() => setShowModal(false)} />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Hapus Plan?"
        message={`Plan "${deleteTarget?.name}" akan dihapus. Tindakan ini tidak bisa dibatalkan.`}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
