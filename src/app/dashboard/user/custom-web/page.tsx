"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconArrowLeft } from "@/components/Icons";

export default function UserCustomWeb() {
  const router = useRouter();
  const [formData, setFormData] = useState({ title: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/user/web-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccess("Tiket pembuatan website berhasil dikirim. Tim PernahGa akan segera menghubungi Anda.");
      setFormData({ title: "", description: "" });
      setTimeout(() => router.refresh(), 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal mengirim tiket.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link
          href="/dashboard/user"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-3"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Ringkasan Bisnis
        </Link>
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Tiket Website Kustom
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Ajukan pembuatan website baru, pembaruan halaman, atau revisi konten bisnis Anda.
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
          <label htmlFor="web-title" className="font-label-md text-label-sm font-bold text-carbon">
            Judul Request / Nama Domain
          </label>
          <input
            id="web-title"
            required
            name="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
            placeholder="Misal: Buat website katalog tokobaju.com"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="web-desc" className="font-label-md text-label-sm font-bold text-carbon">
            Deskripsi Kebutuhan
          </label>
          <p className="text-xs text-on-surface-variant">
            Jelaskan halaman yang dibutuhkan, gaya merek, serta tautan atau produk yang ingin ditampilkan.
          </p>
          <textarea
            id="web-desc"
            required
            rows={5}
            name="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="px-4 py-3 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
            placeholder="Saya ingin website company profile dengan katalog 12 produk utama dan tombol konsultasi langsung ke WhatsApp..."
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="min-h-[46px] px-6 py-2.5 bg-sunburst text-carbon font-label-md text-label-md font-bold rounded-xl border border-carbon hover:bg-sunburst/80 transition-colors disabled:opacity-50"
          >
            {loading ? "Mengirim..." : "Kirim Tiket Website"}
          </button>
        </div>
      </form>
    </main>
  );
}
