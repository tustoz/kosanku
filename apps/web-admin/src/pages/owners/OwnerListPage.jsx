import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  MoreVertical,
  ShieldOff,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import Table from "../../components/common/Table";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Pagination from "../../components/common/Pagination";
import {
  getOwners,
  suspendOwner,
  deleteOwner,
} from "../../services/user.service";
import { formatDate } from "../../utils/constants";
import toast from "react-hot-toast";

export default function OwnerListPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["owners", page, search],
    queryFn: async () => {
      const { data } = await getOwners({ page, limit: 10, search });
      return data;
    },
  });

  const suspendMutation = useMutation({
    mutationFn: ({ id, suspend }) => suspendOwner(id, suspend),
    onSuccess: () => {
      qc.invalidateQueries(["owners"]);
      toast.success("Status owner berhasil diubah.");
    },
    onError: () => toast.error("Gagal mengubah status owner."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteOwner(id),
    onSuccess: () => {
      qc.invalidateQueries(["owners"]);
      toast.success("Owner berhasil dihapus.");
    },
    onError: () => toast.error("Gagal menghapus owner."),
  });

  const columns = [
    {
      key: "full_name",
      label: "Nama Owner",
      render: (v, row) => (
        <div>
          <p className="font-medium text-text-primary">{v}</p>
          <p className="text-xs text-text-muted">{row.email}</p>
        </div>
      ),
    },
    { key: "phone", label: "No. HP", render: (v) => v || "-" },
    {
      key: "is_suspended",
      label: "Status",
      width: 100,
      render: (v, row) =>
        row.is_deleted ? (
          <Badge variant="danger">Dihapus</Badge>
        ) : v ? (
          <Badge variant="danger">Suspend</Badge>
        ) : row.is_active ? (
          <Badge variant="success">Aktif</Badge>
        ) : (
          <Badge>Nonaktif</Badge>
        ),
    },
    { key: "created_at", label: "Dibuat", render: (v) => formatDate(v) },
    {
      key: "_id",
      label: "Aksi",
      width: 80,
      align: "right",
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            to={`/permissions?user=${row._id}`}
            className="text-xs text-primary hover:underline"
          >
            Permission
          </Link>
          <button
            onClick={() =>
              suspendMutation.mutate({
                id: row._id,
                suspend: !row.is_suspended,
              })
            }
            className="p-1.5 rounded-md text-text-muted hover:text-status-warning hover:bg-status-warning-bg transition-colors"
            title={row.is_suspended ? "Aktifkan" : "Suspend"}
          >
            {row.is_suspended ? (
              <ShieldCheck size={15} />
            ) : (
              <ShieldOff size={15} />
            )}
          </button>
          <button
            onClick={() => {
              if (confirm("Hapus owner ini?")) deleteMutation.mutate(row._id);
            }}
            className="p-1.5 rounded-md text-text-muted hover:text-status-danger hover:bg-status-danger-bg transition-colors"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  const owners = data?.data || [];
  const meta = data?.meta || { total_pages: 1 };

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">
            Kelola Owner
          </h1>
          <p className="text-sm text-text-muted">
            {data?.meta?.total ?? 0} owner terdaftar
          </p>
        </div>
        <Link to="/owners/new">
          <Button icon={Plus}>Tambah Owner</Button>
        </Link>
      </div>

      <div className="relative mb-4">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="text"
          placeholder="Cari nama atau email owner..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full pl-9 pr-4 h-9 rounded-md border border-border text-sm text-text-primary bg-white placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      <Table
        columns={columns}
        data={owners}
        loading={isLoading}
        emptyMessage="Belum ada owner terdaftar."
      />
      <Pagination
        page={page}
        totalPages={meta.total_pages}
        onPageChange={setPage}
      />
    </div>
  );
}
