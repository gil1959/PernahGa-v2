"use client";
import { useState, useEffect } from "react";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    smtpEnabled: false,
    smtpHost: "",
    smtpPort: "",
    smtpUser: "",
    smtpPass: "",
    smtpFrom: "",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setFormData({
            smtpEnabled: data.smtpEnabled || false,
            smtpHost: data.smtpHost || "",
            smtpPort: data.smtpPort ? data.smtpPort.toString() : "",
            smtpUser: data.smtpUser || "",
            smtpPass: data.smtpPass || "",
            smtpFrom: data.smtpFrom || "",
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Pengaturan sistem berhasil disimpan.");
      } else {
        setError(data.error || "Gagal menyimpan pengaturan.");
      }
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="p-6 lg:p-8 max-w-4xl mx-auto text-sm text-on-surface-variant">
        Memuat pengaturan...
      </main>
    );
  }

  return (
    <main className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Pengaturan Sistem
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Atur kredensial email SMTP untuk pengiriman kode OTP pendaftaran akun baru.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-paper-white border border-carbon/20 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="smtpEnabled"
                name="smtpEnabled"
                checked={formData.smtpEnabled}
                onChange={handleChange}
                className="w-5 h-5 accent-primary rounded border-carbon"
              />
              <label htmlFor="smtpEnabled" className="font-label-lg text-sm font-bold text-carbon cursor-pointer">
                Aktifkan Pengiriman Email OTP (SMTP)
              </label>
            </div>
            <p className="text-xs text-on-surface-variant mt-1.5 pl-8">
              Jika dinonaktifkan, pengguna yang mendaftar langsung terverifikasi otomatis tanpa langkah OTP.
            </p>
          </div>

          {formData.smtpEnabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-5 border-t border-carbon/15">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="smtpHost" className="font-label-md text-xs font-bold text-carbon">
                  SMTP Host
                </label>
                <input
                  id="smtpHost"
                  type="text"
                  name="smtpHost"
                  value={formData.smtpHost}
                  onChange={handleChange}
                  placeholder="smtp.gmail.com"
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="smtpPort" className="font-label-md text-xs font-bold text-carbon">
                  SMTP Port
                </label>
                <input
                  id="smtpPort"
                  type="number"
                  name="smtpPort"
                  value={formData.smtpPort}
                  onChange={handleChange}
                  placeholder="587"
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="smtpUser" className="font-label-md text-xs font-bold text-carbon">
                  SMTP User (Email)
                </label>
                <input
                  id="smtpUser"
                  type="email"
                  name="smtpUser"
                  value={formData.smtpUser}
                  onChange={handleChange}
                  placeholder="email@gmail.com"
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="smtpPass" className="font-label-md text-xs font-bold text-carbon">
                  SMTP Password / App Password
                </label>
                <input
                  id="smtpPass"
                  type="password"
                  name="smtpPass"
                  value={formData.smtpPass}
                  onChange={handleChange}
                  placeholder="••••••••••••"
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor="smtpFrom" className="font-label-md text-xs font-bold text-carbon">
                  Email Pengirim (From)
                </label>
                <input
                  id="smtpFrom"
                  type="text"
                  name="smtpFrom"
                  value={formData.smtpFrom}
                  onChange={handleChange}
                  placeholder='"PernahGa" <noreply@pernahga.com>'
                  className="min-h-[42px] w-full px-3.5 py-2 rounded-xl border border-carbon bg-surface-container-low focus:bg-paper-white text-[15px]"
                  required
                />
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="p-3.5 rounded-xl border border-error bg-error-container text-on-error-container text-sm font-semibold">
              {error}
            </div>
          )}
          {success && (
            <div role="status" className="p-3.5 rounded-xl border border-carbon bg-mint-pop/25 text-carbon text-sm font-semibold">
              {success}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-carbon text-paper-white font-label-md text-sm font-bold hover:bg-primary transition-colors disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
