import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, MapPin, DoorClosed } from "lucide-react";
import api from "../../services/api";
import Badge from "../../components/common/Badge";
import Pagination from "../../components/common/Pagination";

export default function PropertyListPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["properties", page, search],
    queryFn: async () => {
      const { data } = await api.get("/properties", {
        params: { page, limit: 12, search },
      });
      return data;
    },
  });

  const properties = data?.data || [];
  const meta = data?.meta || { total_pages: 1 };

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">
            Kelola Properti
          </h1>
          <p className="text-sm text-text-muted">
            {data?.meta?.total ?? 0} properti terdaftar
          </p>
        </div>
      </div>

      <div className="relative mb-4">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="text"
          placeholder="Cari nama properti..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full pl-9 pr-4 h-9 rounded-md border border-border text-sm bg-white placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-surface-raised border border-border rounded-md p-5"
            >
              <div className="skeleton h-5 w-3/4 mb-3" />
              <div className="skeleton h-4 w-full mb-2" />
              <div className="skeleton h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : properties.length > 0 ? (
        <div className="grid grid-cols-3 gap-3">
          {properties.map((property) => (
            <Link
              key={property._id}
              to={`/properties/${property._id}`}
              className="block bg-surface-raised border border-border rounded-xl p-5 shadow-card hover:-translate-y-0.5 hover:shadow-card-hover transition-all duration-150"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-base font-semibold text-text-primary">
                  {property.name}
                </h3>
                <Badge variant={property.is_active ? "success" : "default"}>
                  {property.is_active ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
              {property.address?.city && (
                <p className="flex items-center gap-1 text-sm text-text-muted mb-3">
                  <MapPin size={12} />
                  {property.address.city}, {property.address.province}
                </p>
              )}
              <div className="flex items-center gap-4 text-sm text-text-secondary">
                <span className="flex items-center gap-1">
                  <DoorClosed size={14} /> {property.total_rooms} kamar
                </span>
              </div>
              {property.facilities?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {property.facilities.slice(0, 3).map((f) => (
                    <span
                      key={f}
                      className="text-xs bg-primary-light text-primary px-2 py-0.5 rounded-pill"
                    >
                      {f}
                    </span>
                  ))}
                  {property.facilities.length > 3 && (
                    <span className="text-xs text-text-muted">
                      +{property.facilities.length - 3}
                    </span>
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-12 w-12 rounded-full bg-primary-light flex items-center justify-center mb-4">
            <DoorClosed size={24} className="text-primary" />
          </div>
          <p className="text-base font-semibold text-text-primary">
            Belum ada properti
          </p>
          <p className="text-sm text-text-muted mt-1">
            Properti akan muncul di sini setelah owner menambahkan.
          </p>
        </div>
      )}

      <div className="mt-6">
        <Pagination
          page={page}
          totalPages={meta.total_pages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
