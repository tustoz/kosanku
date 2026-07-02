import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import { forgotPassword } from '../../services/auth.service';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch {
      setErr('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-xl font-semibold text-text-primary mb-1">Reset Password</h2>
      <p className="text-sm text-text-muted mb-6">Masukkan email akun Anda untuk menerima link reset.</p>

      {sent ? (
        <Alert variant="success" message="Link reset password telah dikirim ke email Anda. Periksa kotak masuk Anda." />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {err && <Alert variant="danger" message={err} />}
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">Email</label>
            <Input
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" loading={loading}>Kirim Link Reset</Button>
        </form>
      )}

      <p className="text-sm text-center text-text-muted mt-6">
        <Link to="/login" className="text-primary hover:underline">Kembali ke Login</Link>
      </p>
    </AuthLayout>
  );
}
