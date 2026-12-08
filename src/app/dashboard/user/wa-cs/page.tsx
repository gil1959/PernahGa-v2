"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconArrowLeft, IconMessageSquare } from "@/components/Icons";

export default function UserWACS() {
  const router = useRouter();
  const [formData, setFormData] = useState({ phoneNumber: "", systemPrompt: "", autoReply: true });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/user/wa-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccess("Konfigurasi WhatsApp berhasil disimpan. Pega siap membalas pelanggan.");
      setTimeout(() => router.refresh(), 1000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui konfigurasi.");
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
          WhatsApp AI CS
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Atur nomor WhatsApp Bisnis dan pengetahuan produk agar Pega merespons pelanggan secara akurat.
        </p>
      </div>

      <div className="mb-6 bg-paper-white p-4 rounded-2xl border border-carbon/20 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-full bg-mint-pop/40 border border-carbon flex items-center justify-center shrink-0 text-carbon">
          <IconMessageSquare className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-label-md text-label-sm font-bold text-carbon">Status Koneksi</h2>
          <p className="text-xs text-on-surface-variant">
            Isi nomor WhatsApp Bisnis Anda di bawah untuk mengaktifkan integrasi.
          </p>
        </div>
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
          <label htmlFor="wa-phone" className="font-label-md text-label-sm font-bold text-carbon">
            Nomor WhatsApp Bisnis
          </label>
          <input
            id="wa-phone"
            required
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            className="min-h-[44px] px-4 py-2.5 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
            placeholder="6281234567890"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="wa-prompt" className="font-label-md text-label-sm font-bold text-carbon">
            Basis Pengetahuan (System Prompt)
          </label>
          <p className="text-xs text-on-surface-variant">
            Tuliskan daftar produk, harga, jam operasional, aturan pengiriman, serta gaya bahasa balasan.
          </p>
          <textarea
            id="wa-prompt"
            required
            rows={6}
            name="systemPrompt"
            value={formData.systemPrompt}
            onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
            className="px-4 py-3 border border-carbon rounded-xl bg-surface-container-low focus:bg-paper-white text-[16px] text-carbon focus:outline-none focus:ring-2 focus:ring-secondary"
            placeholder="Contoh: Kamu adalah CS Toko Baju PernahGa. Jam buka 09:00–21:00 WIB. Balas ramah dengan sapaan Kak..."
          />
        </div>

        <div className="flex items-center gap-3 pt-1">
          <input
            type="checkbox"
            id="autoReply"
            checked={formData.autoReply}
            onChange={(e) => setFormData({ ...formData, autoReply: e.target.checked })}
            className="w-5 h-5 accent-primary rounded border-carbon"
          />
          <label htmlFor="autoReply" className="font-label-md text-label-sm font-bold text-carbon cursor-pointer">
            Aktifkan Auto Reply &amp; Human Takeover Otomatis
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="min-h-[46px] px-6 py-2.5 bg-mint-pop text-carbon font-label-md text-label-md font-bold rounded-xl border border-carbon hover:bg-mint-pop/80 transition-colors disabled:opacity-50"
          >
            {loading ? "Menyimpan..." : "Simpan Konfigurasi AI"}
          </button>
        </div>
      </form>
    </main>
  );
}
