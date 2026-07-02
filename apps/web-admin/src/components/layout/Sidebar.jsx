import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Shield,
  CreditCard,
  Package,
  FileText,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import api from "../../services/api";
import toast from "react-hot-toast";

const NAV_ITEMS = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/owners", icon: Users, label: "Kelola Owner" },
  { to: "/properties", icon: Building2, label: "Kelola Properti" },
  { to: "/permissions", icon: Shield, label: "Manajemen Permission" },
  { to: "/subscriptions", icon: CreditCard, label: "Subscription", end: true },
  { to: "/subscriptions/plans", icon: Package, label: "Paket Langganan" },
  { to: "/audit-logs", icon: FileText, label: "Log Aktivitas" },
  { to: "/settings", icon: Settings, label: "Pengaturan" },
];

export default function Sidebar({ isExpanded, onToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {}

    logout();
    navigate("/login");
    toast.success("Berhasil logout.");
  };

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 bg-text-nverse border-r border-border flex flex-col z-30
        transition-all duration-200 ease-in-out
        ${isExpanded ? "w-64" : "w-20"}
      `}
    >
      {/* Logo + Toggle */}
      <div
        className={`
          border-b border-border flex items-center
          ${isExpanded ? "px-6 py-6 justify-between" : "px-3 py-6 justify-center"}
        `}
      >
        {isExpanded && (
          <div className="min-w-0">
            <span className="text-xl font-bold tracking-tight">
              <span className="text-primary">Kosanku</span>
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          className="h-9 w-9 rounded-md flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors shrink-0"
          title={isExpanded ? "Tutup sidebar" : "Buka sidebar"}
        >
          {isExpanded ? (
            <PanelLeftClose size={18} />
          ) : (
            <PanelLeftOpen size={18} />
          )}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
        <div className="px-3 space-y-0.5">
          {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={!isExpanded ? label : undefined}
              className={({ isActive }) =>
                `
                  flex items-center rounded-md text-sm font-medium transition-colors duration-100
                  ${isExpanded ? "gap-2 px-4 py-2.5" : "justify-center px-0 py-[11px]"}
                  ${
                    isActive
                      ? "bg-primary-light text-primary"
                      : "text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                  }
                `
              }
            >
              <Icon size={18} className="shrink-0" />

              {isExpanded && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* User footer */}
      <div
        className={`
    border-t border-border
    ${isExpanded ? "px-4 py-4" : "px-3 py-4"}
  `}
      >
        {isExpanded ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-8 w-8 rounded-full bg-primary-light flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                {user?.full_name?.[0]?.toUpperCase() || "S"}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate max-w-[140px]">
                  {user?.full_name}
                </p>

                <p className="text-xs text-text-muted truncate max-w-[140px]">
                  {user?.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="
          h-9 w-9 rounded-md flex items-center justify-center shrink-0
          text-text-secondary hover:text-status-danger hover:bg-surface-raised
          transition-colors
        "
              title="Keluar"
            >
              <LogOut size={17} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-primary-light flex items-center justify-center text-primary font-semibold text-sm shrink-0">
              {user?.full_name?.[0]?.toUpperCase() || "S"}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="
          h-9 w-9 rounded-md flex items-center justify-center
          text-text-secondary hover:text-status-danger hover:bg-surface-raised
          transition-colors
        "
              title="Keluar"
            >
              <LogOut size={17} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
