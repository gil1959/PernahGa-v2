"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    smtpEnabled: false,
    smtpHost: "",
    smtpPort: "",
    smtpUser: "",
    smtpPass: "",
    smtpFrom: ""
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setFormData({
            smtpEnabled: data.smtpEnabled || false,
            smtpHost: data.smtpHost || "",
            smtpPort: data.smtpPort ? data.smtpPort.toString() : "",
            smtpUser: data.smtpUser || "",
            smtpPass: data.smtpPass || "",
            smtpFrom: data.smtpFrom || ""
          });
        }
        setLoading(false);
      });
  }, []);

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Pengaturan berhasil disimpan.");
      } else {
        setMessage(data.error || "Gagal menyimpan pengaturan.");
      }
    } catch (err) {
      setMessage("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-space-2xl text-center">Loading...</div>;

  return (
    <main className="flex-1 p-space-2xl overflow-y-auto">
        <div className="max-w-4xl">
          <h1 className="font-heading-xl text-heading-xl text-carbon mb-space-sm">Pengaturan Sistem</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-space-2xl">Atur kredensial email SMTP untuk pengiriman OTP Register.</p>

          <form onSubmit={handleSubmit} className="bg-paper-white border border-carbon rounded-2xl p-space-xl shadow-[4px_4px_0px_#000000]">
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <input 
                  type="checkbox" 
                  id="smtpEnabled" 
                  name="smtpEnabled" 
                  checked={formData.smtpEnabled} 
                  onChange={handleChange} 
                  className="w-5 h-5 rounded border-carbon focus:ring-carbon text-carbon"
                />
                <label htmlFor="smtpEnabled" className="font-label-lg font-bold text-carbon">
                  Aktifkan Pengiriman Email OTP (SMTP)
                </label>
              </div>
              <p className="text-sm text-on-surface-variant -mt-4 pl-8">
                Jika dinonaktifkan, user yang register akan langsung auto-verified tanpa langkah OTP.
              </p>

              {formData.smtpEnabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-carbon">
                  <div className="flex flex-col gap-2">
                    <label className="font-label-md font-bold text-carbon">SMTP Host</label>
                    <input type="text" name="smtpHost" value={formData.smtpHost} onChange={handleChange} placeholder="smtp.gmail.com" className="w-full px-space-md py-space-sm rounded-xl border border-carbon focus:outline-none focus:ring-2 focus:ring-carbon font-body-md" required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-label-md font-bold text-carbon">SMTP Port</label>
                    <input type="number" name="smtpPort" value={formData.smtpPort} onChange={handleChange} placeholder="587" className="w-full px-space-md py-space-sm rounded-xl border border-carbon focus:outline-none focus:ring-2 focus:ring-carbon font-body-md" required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-label-md font-bold text-carbon">SMTP User (Email)</label>
                    <input type="email" name="smtpUser" value={formData.smtpUser} onChange={handleChange} placeholder="email@gmail.com" className="w-full px-space-md py-space-sm rounded-xl border border-carbon focus:outline-none focus:ring-2 focus:ring-carbon font-body-md" required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="font-label-md font-bold text-carbon">SMTP Password / App Password</label>
                    <input type="password" name="smtpPass" value={formData.smtpPass} onChange={handleChange} placeholder="xxxx xxxx xxxx xxxx" className="w-full px-space-md py-space-sm rounded-xl border border-carbon focus:outline-none focus:ring-2 focus:ring-carbon font-body-md" required />
                  </div>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="font-label-md font-bold text-carbon">Email Pengirim (From)</label>
                    <input type="text" name="smtpFrom" value={formData.smtpFrom} onChange={handleChange} placeholder="&quot;PernahGa&quot; <noreply@pernahga.com>" className="w-full px-space-md py-space-sm rounded-xl border border-carbon focus:outline-none focus:ring-2 focus:ring-carbon font-body-md" required />
                  </div>
                </div>
              )}

              {message && (
                <div className={`p-4 rounded-xl border border-carbon ${message.includes('berhasil') ? 'bg-mint-pop/30 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {message}
                </div>
              )}

              <div className="flex justify-end pt-4">
                <button type="submit" disabled={saving} className="px-space-xl py-space-sm rounded-full bg-carbon text-paper-white font-label-md font-bold shadow-[2px_2px_0px_#55db9c] hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#55db9c] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
  );
}