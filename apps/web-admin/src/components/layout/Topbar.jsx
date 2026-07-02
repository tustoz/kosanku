import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const CRUMBS = {
  '/dashboard': ['Dashboard'],
  '/owners': ['Kelola Owner'],
  '/owners/new': ['Kelola Owner', 'Tambah Owner'],
  '/properties': ['Kelola Properti'],
  '/permissions': ['Manajemen Permission'],
  '/subscriptions': ['Subscription & Billing'],
  '/reports': ['Laporan Platform'],
  '/audit-logs': ['Log Aktivitas'],
  '/settings': ['Pengaturan'],
};

export default function Topbar() {
  const location = useLocation();
  const { user } = useAuth();
  const crumbs = CRUMBS[location.pathname] || [location.pathname.replace('/', '')];

  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-surface-raised border-b border-border flex items-center justify-between px-8 z-20">
      <nav className="flex items-center gap-2 text-sm">
        {crumbs.map((crumb, i) => (
          <React.Fragment key={crumb}>
            {i > 0 && <span className="text-text-muted">›</span>}
            <span className={i === crumbs.length - 1 ? 'text-text-primary font-medium' : 'text-text-muted'}>
              {crumb}
            </span>
          </React.Fragment>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <button className="relative h-9 w-9 flex items-center justify-center rounded-md text-text-muted hover:text-text-primary hover:bg-surface transition-colors">
          <Bell size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-primary-light flex items-center justify-center text-primary font-semibold text-sm">
            {user?.full_name?.[0]?.toUpperCase() || 'S'}
          </div>
          <span className="text-sm font-medium text-text-primary">{user?.full_name || 'Super Admin'}</span>
        </div>
      </div>
    </header>
  );
}
