import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Search, Save, RotateCcw, ChevronDown, ChevronRight } from 'lucide-react';
import { getAllPermissions, getOwners, getUserPermissions, setUserPermissions } from '../../services/user.service';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';

export default function PermissionManagerPage() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [search, setSearch] = useState('');
  const [permissions, setPermissions] = useState([]);
  const [expandedModules, setExpandedModules] = useState({});

  const { data: ownersData } = useQuery({
    queryKey: ['owners-list'],
    queryFn: async () => { const { data } = await getOwners({ limit: 100 }); return data.data; },
  });

  const { data: allPermissions } = useQuery({
    queryKey: ['all-permissions'],
    queryFn: async () => { const { data } = await getAllPermissions(); return data.data; },
  });

  const { data: userPerms, refetch: refetchPerms } = useQuery({
    queryKey: ['user-permissions', selectedUser?._id],
    queryFn: async () => {
      if (!selectedUser) return [];
      const { data } = await getUserPermissions(selectedUser._id);
      return data.data;
    },
    enabled: !!selectedUser,
  });

  useEffect(() => {
    if (userPerms) setPermissions(userPerms);
  }, [userPerms]);

  const saveMutation = useMutation({
    mutationFn: () => setUserPermissions(selectedUser._id, permissions),
    onSuccess: () => { toast.success('Permission berhasil disimpan.'); refetchPerms(); },
    onError: () => toast.error('Gagal menyimpan permission.'),
  });

  // Label modul yang ramah untuk pengguna non-IT
  const moduleLabels = {
    'USER MANAGEMENT': 'Manajemen Pengguna',
    'PROPERTY MANAGEMENT': 'Manajemen Properti',
    'ROOM MANAGEMENT': 'Manajemen Kamar',
    'TENANT MANAGEMENT': 'Manajemen Penghuni',
    'PAYMENT & BILLING': 'Pembayaran & Tagihan',
    'EXPENSE MANAGEMENT': 'Manajemen Pengeluaran',
    'NOTIFICATION': 'Notifikasi',
    'PACKAGE MANAGEMENT': 'Manajemen Paket',
    'VISITOR LOG': 'Log Tamu',
    'REPORT & ANALYTICS': 'Laporan & Analitik',
    'SUBSCRIPTION BILLING': 'Tagihan Langganan',
    'OPTIONAL FEATURES': 'Fitur Opsional',
    'AUTHENTICATION': 'Keamanan & Akses',
  };
  const moduleLabel = (m) => moduleLabels[m] || m;

  const modules = {};
  (allPermissions || []).forEach((p) => {
    if (!modules[p.module]) modules[p.module] = [];
    modules[p.module].push(p);
  });

  const togglePerm = (key) => {
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  const filteredOwners = (ownersData || []).filter(
    (o) => o.full_name.toLowerCase().includes(search.toLowerCase()) || o.email.toLowerCase().includes(search.toLowerCase())
  );

  const hasChanges = JSON.stringify(permissions.sort()) !== JSON.stringify((userPerms || []).sort());

  return (
    <div className="animate-in">
      <h1 className="text-2xl font-semibold text-text-primary mb-6">Manajemen Permission</h1>

      <div className="grid grid-cols-[280px_1fr] gap-6">
        {/* User selector */}
        <div className="bg-surface-raised border border-border rounded-sm overflow-hidden">
          <div className="p-3 border-b border-border">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                placeholder="Cari owner..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 h-8 rounded-sm border border-border text-sm bg-white placeholder:text-text-muted focus:outline-none focus:border-primary"
              />
            </div>
          </div>
          <div className="overflow-y-auto max-h-[600px]">
            {filteredOwners.map((owner) => (
              <button
                key={owner._id}
                onClick={() => setSelectedUser(owner)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-border last:border-0 transition-colors ${
                  selectedUser?._id === owner._id ? 'bg-primary-light' : 'hover:bg-surface'
                }`}
              >
                <div className="h-8 w-8 rounded-full bg-primary-light flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-semibold text-primary">{owner.full_name[0]}</span>
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold truncate ${selectedUser?._id === owner._id ? 'text-primary' : 'text-text-primary'}`}>{owner.full_name}</p>
                  <p className="text-xs text-text-muted truncate">{owner.email}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Permission panel */}
        <div>
          {!selectedUser ? (
            <div className="bg-surface-raised border border-border rounded-sm flex items-center justify-center h-48">
              <p className="text-md text-text-muted">Pilih user untuk mengelola permission</p>
            </div>
          ) : (
            <div className="bg-surface-raised border border-border rounded-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <div>
                  <p className="text-base font-semibold text-text-primary">{selectedUser.full_name}</p>
                  <p className="text-sm text-text-muted">{permissions.length} permission aktif</p>
                </div>
                {hasChanges && (
                  <span className="text-xs text-status-warning bg-status-warning-bg px-3 py-1 rounded-pill font-semibold">
                    Ada perubahan belum disimpan
                  </span>
                )}
              </div>

              <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
                {Object.entries(modules).map(([module, perms]) => {
                  const activeCount = perms.filter((p) => permissions.includes(p.key)).length;
                  const isExpanded = expandedModules[module] !== false;

                  return (
                    <div key={module}>
                      <button
                        onClick={() => setExpandedModules((prev) => ({ ...prev, [module]: !isExpanded }))}
                        className="w-full flex items-center justify-between px-6 py-3 hover:bg-surface transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {isExpanded ? <ChevronDown size={16} className="text-text-muted" /> : <ChevronRight size={16} className="text-text-muted" />}
                          <span className="text-sm font-semibold text-text-primary">{moduleLabel(module)}</span>
                        </div>
                        <Badge variant={activeCount > 0 ? 'primary' : 'default'}>{activeCount}/{perms.length}</Badge>
                      </button>

                      {isExpanded && (
                        <div className="grid grid-cols-2 gap-0 px-4 pb-3">
                          {perms.map((perm) => (
                            <label key={perm.key} className="flex items-start gap-3 py-2 px-2 rounded-md hover:bg-surface cursor-pointer">
                              <div className="relative mt-0.5">
                                <input
                                  type="checkbox"
                                  checked={permissions.includes(perm.key)}
                                  onChange={() => togglePerm(perm.key)}
                                  className="sr-only"
                                />
                                <div className={`h-4 w-4 rounded flex items-center justify-center border-2 transition-colors ${permissions.includes(perm.key) ? 'bg-primary border-primary' : 'bg-white border-border hover:border-primary'}`}>
                                  {permissions.includes(perm.key) && (
                                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                              <div>
                                <p className="text-sm text-text-primary leading-snug">{perm.description_id}</p>
                              </div>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="sticky bottom-0 flex items-center justify-between px-6 py-4 border-t border-border bg-surface-raised">
                <Button
                  variant="ghost"
                  icon={RotateCcw}
                  onClick={() => setPermissions(userPerms || [])}
                  disabled={!hasChanges}
                >
                  Reset
                </Button>
                <Button
                  icon={Save}
                  loading={saveMutation.isPending}
                  onClick={() => saveMutation.mutate()}
                  disabled={!hasChanges}
                >
                  Simpan Perubahan
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
