import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import api from "../../services/api";
import useAuthStore from "../../store/authStore";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import toast from "react-hot-toast";
import AuthLayout from "../../components/layout/AuthLayout";

export default function LoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      setAuth(data.data.user, data.data.access_token, data.data.refresh_token);
      navigate("/dashboard");
    } catch (err) {
      toast.error(
        err.response?.data?.error?.message ||
          "Login gagal. Periksa email dan password Anda.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-xl font-semibold text-text-primary mb-1">
        Selamat datang kembali
      </h2>
      <p className="text-sm text-text-muted mb-6">Masuk ke akun Kosanku Anda</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="nama@email.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
          autoFocus
        />

        <div className="flex flex-col gap-1">
          <label className="text-[13px] font-semibold text-text-primary">
            Password
          </label>
          <div className="relative">
            <input
              type={showPass ? "text" : "password"}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              className="w-full h-10 px-[14px] pr-10 rounded-md border border-border text-sm text-text-primary bg-white placeholder:text-text-muted focus:outline-none focus:border-primary transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <a
            href="/forgot-password"
            className="text-xs text-primary hover:text-primary-hover"
          >
            Lupa password?
          </a>
        </div>

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          Masuk
        </Button>
      </form>
    </AuthLayout>
  );
}
