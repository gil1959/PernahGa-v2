"use client";
import { useState } from "react";
import Link from "next/link";

export default function LupaPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      
      if (!res.ok) {
        alert(data.error || "Gagal mengirim link reset password");
      } else {
        setSent(true);
      }
    } catch (err) {
      alert("Terjadi kesalahan jaringan");
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="font-headline-lg text-headline-lg-mobile text-carbon uppercase tracking-tight">Lupa Password</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2">Masukkan email Anda dan kami akan mengirimkan link reset password.</p>
        </div>
        <div className="bg-paper-white border border-carbon rounded-[28px] p-space-lg shadow-[6px_6px_0px_#000000]">
          {sent ? (
            <div className="flex flex-col items-center gap-space-md text-center py-space-md">
              <div className="w-16 h-16 rounded-full bg-mint-pop border border-carbon flex items-center justify-center shadow-[3px_3px_0px_#000]">
                <span className="material-symbols-outlined text-carbon text-3xl">mark_email_read</span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-carbon">Email Terkirim</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">Cek inbox atau folder spam email <strong>{email}</strong>. Link reset valid selama 30 menit.</p>
              <Link href="/login" className="inline-flex items-center gap-2 px-space-lg py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-electric-blue hover:text-carbon transition-all">
                <span className="material-symbols-outlined text-lg">arrow_back</span>Kembali ke Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <label htmlFor="email" className="font-label-md text-label-md text-carbon">Email Bisnis</label>
                <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nama@bisnisanda.com" className="w-full bg-surface-container-low border border-carbon rounded-full px-space-md py-3 text-carbon font-body-sm placeholder:text-outline focus:outline-none focus:bg-paper-white" required />
              </div>
              <button type="submit" disabled={loading} className="w-full py-3.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-lg hover:bg-electric-blue hover:text-carbon transition-all shadow-[3px_3px_0px_#ffd731] disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? <><span className="material-symbols-outlined text-lg animate-spin">progress_activity</span>Mengirim...</> : <><span className="material-symbols-outlined text-lg">send</span>Kirim Link Reset</>}
              </button>
              <div className="text-center">
                <Link href="/login" className="font-label-sm text-label-sm text-on-surface-variant hover:text-carbon underline">Kembali ke Login</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
