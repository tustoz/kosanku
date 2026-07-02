import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, MapPin, DoorClosed, Users, Image as ImageIcon } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import { ROOM_STATUS, formatCurrency } from '../../utils/constants';

export default function PropertyDetailPage() {
  const { id } = useParams();

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      const { data } = await api.get(`/properties/${id}`);
      return data.data;
    },
  });

  const { data: rooms = [] } = useQuery({
    queryKey: ['property-rooms', id],
    queryFn: async () => {
      const { data } = await api.get(`/properties/${id}/rooms`, { params: { limit: 100 } });
      return data.data;
    },
  });

  const { data: photos = [] } = useQuery({
    queryKey: ['property-photos', id],
    queryFn: async () => {
      const { data } = await api.get(`/properties/${id}/photos`);
      return data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="animate-in">
        <div className="h-8 w-48 bg-surface rounded shimmer mb-6" />
        <div className="h-40 bg-surface rounded-xl shimmer" />
      </div>
    );
  }

  const occupied = rooms.filter((r) => r.status !== 'available').length;
  const available = rooms.filter((r) => r.status === 'available').length;

  return (
    <div className="animate-in">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/properties" className="flex items-center gap-1 text-sm text-text-muted hover:text-primary transition-colors">
          <ChevronLeft size={16} /> Kelola Properti
        </Link>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-xl bg-primary-light flex items-center justify-center">
            <Building2 size={24} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-text-primary">{property?.name}</h1>
            {property?.address?.city && (
              <p className="flex items-center gap-1 text-sm text-text-muted mt-0.5">
                <MapPin size={12} />
                {[property.address.street, property.address.city, property.address.province].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
          <Badge variant={property?.is_active ? 'success' : 'default'}>
            {property?.is_active ? 'Aktif' : 'Nonaktif'}
          </Badge>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-surface border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <DoorClosed size={16} className="text-text-muted" />
            <span className="text-xs text-text-muted font-medium uppercase tracking-wide">Total Kamar</span>
          </div>
          <p className="text-2xl font-semibold text-text-primary">{property?.total_rooms ?? rooms.length}</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <Users size={16} className="text-status-info" />
            <span className="text-xs text-text-muted font-medium uppercase tracking-wide">Terisi</span>
          </div>
          <p className="text-2xl font-semibold text-text-primary">{occupied}</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <DoorClosed size={16} className="text-status-success" />
            <span className="text-xs text-text-muted font-medium uppercase tracking-wide">Tersedia</span>
          </div>
          <p className="text-2xl font-semibold text-text-primary">{available}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Rooms list */}
        <div className="col-span-2 bg-surface border border-border rounded-xl p-6">
          <h2 className="text-sm font-semibold text-text-primary mb-4">Daftar Kamar</h2>
          {rooms.length === 0 ? (
            <p className="text-sm text-text-muted">Belum ada kamar.</p>
          ) : (
            <div className="divide-y divide-border">
              {rooms.map((room) => {
                const st = ROOM_STATUS[room.status] || ROOM_STATUS.available;
                return (
                  <div key={room._id} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-primary-light flex items-center justify-center">
                        <span className="text-xs font-mono font-semibold text-primary">{room.room_number}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text-primary">Kamar {room.room_number}</p>
                        <p className="text-xs text-text-muted">
                          {room.current_occupants ?? 0}/{room.capacity ?? 1} penghuni · {room.payment_scheme}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-text-primary">{formatCurrency(room.price)}</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-pill ${st.color}`}>{st.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Side: facilities + photos */}
        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-xl p-6">
            <h2 className="text-sm font-semibold text-text-primary mb-4">Fasilitas</h2>
            {property?.facilities?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {property.facilities.map((f) => (
                  <span key={f} className="text-xs bg-primary-light text-primary px-2.5 py-1 rounded-pill">{f}</span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted">Belum ada fasilitas.</p>
            )}
          </div>

          <div className="bg-surface border border-border rounded-xl p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-text-primary mb-4">
              <ImageIcon size={14} /> Foto ({photos.length})
            </h2>
            {photos.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {photos.map((p) => (
                  <img key={p._id} src={p.url} alt="" className="aspect-square object-cover rounded-lg border border-border" />
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted">Belum ada foto.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
