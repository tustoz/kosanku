import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import { createOwner } from '../../services/user.service';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import toast from 'react-hot-toast';

export default function OwnerCreatePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await createOwner(form);
      setResult(data.data);
      toast.success('Owner berhasil dibuat!');
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Gagal membuat owner.');
    } finally {
      setLoading(false);
    }
  };

  const copyPassword = () => {
    navigator.clipboard.writeText(result.temp_password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (result) {
    return (
      <div className="animate-in max-w-lg">
        <div className="bg-status-success-bg border border-status-success rounded-xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-status-success mb-1">Owner berhasil dibuat!</h2>
          <p className="text-sm text-status-success">
            Bagikan password sementara berikut kepada owner. Password harus segera diganti setelah login pertama.
          </p>
        </div>

        <div className="bg-surface-raised border border-border rounded-xl p-6 space-y-4">
          <div>
            <p className="text-xs text-text-muted font-semibold uppercase tracking-wide mb-1">Email</p>
            <p className="text-sm text-text-primary font-mono">{result.user.email}</p>
          </div>
          <div>
            <p className="text-xs text-text-muted font-semibold uppercase tracking-wide mb-1">Password Sementara</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-sm bg-surface border border-border rounded-md px-3 py-2 font-mono text-text-primary">
                {result.temp_password}
              </code>
              <button
                onClick={copyPassword}
                className="p-2 rounded-md bg-surface border border-border text-text-muted hover:text-text-primary transition-colors"
              >
                {copied ? <Check size={16} className="text-status-success" /> : <Copy size={16} />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button onClick={() => navigate('/owners')}>Kembali ke Daftar Owner</Button>
          <Button variant="secondary" onClick={() => { setResult(null); setForm({ full_name: '', email: '', phone: '' }); }}>
            Tambah Owner Lagi
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in max-w-lg">
      <button
        onClick={() => navigate('/owners')}
        className="flex items-center gap-2 text-sm text-text-muted hover:text-text-primary mb-6 transition-colors"
      >
        <ArrowLeft size={16} /> Kembali
      </button>

      <h1 className="text-2xl font-semibold text-text-primary mb-6">Tambah Owner Baru</h1>

      <div className="bg-surface-raised border border-border rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nama Lengkap"
            placeholder="contoh: Ibu Susi Susanti"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
          />
          <Input
            label="Email"
            type="email"
            placeholder="susi@email.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            label="No. HP (opsional)"
            type="tel"
            placeholder="08123456789"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />

          <div className="pt-2">
            <p className="text-xs text-text-muted mb-4">
              Password sementara akan di-generate otomatis. Bagikan kepada owner untuk login pertama kali.
            </p>
            <Button type="submit" loading={loading} className="w-full">
              Buat Akun Owner
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
