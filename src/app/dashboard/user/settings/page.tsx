"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconArrowLeft } from "@/components/Icons";

export default function UserSettings() {
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", phone: "", businessName: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/user/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccess("Profil akun dan bisnis berhasil diperbarui.");
      setTimeout(() => router.refresh(), 1000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <Link
          href="/dashboard/user"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-3"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Ringkasan Bisnis
        </Link>
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Pengaturan Akun &amp; Bisnis
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Perbarui nama penanggung jawab, nomor kontak, dan nama usaha Anda.
        </p>
      </div>

      {error && (
        <div role="alert" className="mb-5 p-3.5 bg-error-container text-on-error-container rounded-xl border border-error text-sm font-semibold">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="mb-5 p-3.5 bg-mint-pop/25 text-carbon rounded-xl border border-carbon text-sm font-semibold">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 bg-paper-white p-6 rounded-2xl border border-carbon/20">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="set-name" className="font-label-md text-label-sm font-bold text-carbon">
            Nama Lengkap
          </label>
          <input
            id="set-name"
            required
            name="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
            placeholder="Masukkan nama lengkap baru"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="set-phone" className="font-label-md text-label-sm font-bold text-carbon">
            Nomor Telepon / WhatsApp
          </label>
          <input
            id="set-phone"
            name="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
            placeholder="0812..."
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="set-business" className="font-label-md text-label-sm font-bold text-carbon">
            Nama Bisnis
          </label>
          <input
            id="set-business"
            required
            name="businessName"
            value={formData.businessName}
            onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
            className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
            placeholder="Nama toko atau perusahaan"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="min-h-[46px] px-6 py-2.5 bg-carbon text-paper-white font-label-md text-label-md font-bold rounded-xl hover:bg-primary transition-colors disabled:opacity-50"
          >
            {loading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </main>
  );
}
