import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Building2,
  DoorClosed,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { formatCurrency, formatDate } from "../../utils/constants";
import api from "../../services/api";

const StatCard = ({
  icon: Icon,
  label,
  value,
  delta,
  color = "text-primary",
}) => (
  <div className="bg-surface-raised border border-border rounded-xl p-5 shadow-card animate-in">
    <div className="flex items-start justify-between mb-3">
      <div
        className={`h-10 w-10 rounded-lg flex items-center justify-center ${color === "text-primary" ? "" : ""}`}
      >
        <Icon size={24} className={color} />
      </div>
      {delta !== undefined && (
        <span
          className={`text-xs font-semibold px-2 py-1 rounded-pill ${delta >= 0 ? "text-status-success bg-status-success-bg" : "text-status-danger bg-status-danger-bg"}`}
        >
          {delta >= 0 ? "+" : ""}
          {delta}%
        </span>
      )}
    </div>
    <p className="text-xs text-text-primary font-medium uppercase tracking-wide">
      {label}
    </p>
    <p className="text-2xl font-semibold text-text-primary mt-1">{value}</p>
  </div>
);

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["platform-dashboard"],
    queryFn: async () => {
      const { data } = await api.get("/dashboard/platform");
      return data.data;
    },
  });

  const stats = data || {};

  return (
    <div className="animate-in bg-white">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">
            Dashboard Platform
          </h1>
          <p className="text-sm text-text-muted">
            Ringkasan seluruh aktivitas Kosanku
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <StatCard
          icon={TrendingUp}
          label="Revenue Bulan Ini"
          value={
            isLoading ? "-" : formatCurrency(stats.revenue_this_month ?? 0)
          }
          color="text-status-success"
        />
        <StatCard
          icon={Users}
          label="Owner Aktif"
          value={isLoading ? "-" : (stats.active_owners ?? 0)}
        />
        <StatCard
          icon={Building2}
          label="Total Properti"
          value={isLoading ? "-" : (stats.total_properties ?? 0)}
        />
        <StatCard
          icon={DoorClosed}
          label="Penghuni Aktif"
          value={
            isLoading
              ? "-"
              : (stats.total_active_tenants ?? 0).toLocaleString("id-ID")
          }
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-surface-raised border border-border rounded-xl p-5 shadow-card">
          <h3 className="text-sm font-semibold text-text-primary mb-4">
            Status Owner
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-status-success" />
                <span className="text-sm text-text-secondary">Aktif</span>
              </div>
              <span className="text-sm font-semibold text-text-primary">
                {stats.active_owners ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-status-warning" />
                <span className="text-sm text-text-secondary">Suspend</span>
              </div>
              <span className="text-sm font-semibold text-text-primary">
                {stats.suspended_owners ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-text-muted" />
                <span className="text-sm text-text-secondary">Total Owner</span>
              </div>
              <span className="text-sm font-semibold text-text-primary">
                {stats.total_owners ?? 0}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-raised border border-border rounded-xl p-5 shadow-card">
          <h3 className="text-sm font-semibold text-text-primary mb-4">
            Platform Stats
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">Total Kamar</span>
              <span className="text-sm font-semibold text-text-primary">
                {stats.total_rooms ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">
                Owner Baru Bulan Ini
              </span>
              <span className="text-sm font-semibold text-text-primary">
                {stats.new_owners_this_month ?? 0}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-raised-raised border border-border rounded-xl p-5 shadow-card">
          <h3 className="text-sm font-semibold text-text-primary mb-4">
            Revenue
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">Bulan Ini</span>
              <span className="text-sm font-semibold text-status-success">
                {formatCurrency(stats.revenue_this_month ?? 0)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
