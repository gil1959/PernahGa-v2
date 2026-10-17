"use client";
import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function UbahPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Password tidak cocok");
      return;
    }
    if (password.length < 8) {
      setError("Password minimal 8 karakter");
      return;
    }

    setLoading(true);
    setError("");
    setMsg("");
    
    try {
      const res = await fetch("/api/auth/reset-password/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      setMsg("Password berhasil diubah! Silakan login dengan password baru.");
    } catch (err: any) {
      setError(err.message || "Gagal mengubah password");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-soft-mist flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-2xl font-bold mb-4 text-carbon">Link Tidak Valid</h1>
        <p className="text-on-surface-variant mb-6">Token reset password hilang atau sudah kadaluwarsa.</p>
        <Link href="/lupa-password" className="text-mint-pop underline font-bold">Minta link reset baru</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sky-wash flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-space-xl">
          <Link href="/" className="inline-flex items-center gap-space-sm group mb-space-lg">
            <div className="w-10 h-10 rounded-full bg-mint-pop border border-carbon overflow-hidden flex items-center justify-center group-hover:scale-105 transition-transform shadow-[1px_1px_0px_#000000]">
              <img src="/logo.png" alt="PernahGa Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-headline-md text-headline-md tracking-tight text-carbon font-extrabold">PernahGa</span>
          </Link>
          <h1 className="font-headline-lg text-headline-lg-mobile text-carbon uppercase tracking-tight">Buat Password Baru</h1>
        </div>
        <div className="bg-paper-white border border-carbon rounded-[28px] p-space-lg shadow-[6px_6px_0px_#000000]">
          {msg ? (
            <div className="flex flex-col items-center gap-space-md text-center py-space-md">
              <div className="w-16 h-16 rounded-full bg-mint-pop border border-carbon flex items-center justify-center shadow-[3px_3px_0px_#000]">
                <span className="material-symbols-outlined text-carbon text-3xl">check_circle</span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-carbon text-green-700">{msg}</h2>
              <Link href="/login" className="mt-4 inline-flex items-center gap-2 px-space-lg py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-electric-blue hover:text-carbon transition-all">
                <span className="material-symbols-outlined text-lg">login</span>Masuk ke Dashboard
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
              {error && <div className="p-3 bg-red-100 text-red-700 rounded border border-red-300 text-sm">{error}</div>}
              
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">Password Baru</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimal 8 karakter" className="w-full bg-surface-container-low border border-carbon rounded-xl px-space-md py-3 text-carbon font-body-sm focus:outline-none focus:ring-2 focus:ring-mint-pop" required />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">Konfirmasi Password Baru</label>
                <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Ketik ulang password" className="w-full bg-surface-container-low border border-carbon rounded-xl px-space-md py-3 text-carbon font-body-sm focus:outline-none focus:ring-2 focus:ring-mint-pop" required />
              </div>
              
              <button type="submit" disabled={loading} className="w-full py-3.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-lg hover:bg-electric-blue hover:text-carbon transition-all shadow-[3px_3px_0px_#ffd731] disabled:opacity-50 mt-2">
                {loading ? "Menyimpan..." : "Simpan Password Baru"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function UbahPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-sky-wash flex items-center justify-center font-bold">Memuat...</div>}>
      <UbahPasswordForm />
    </Suspense>
  );
}