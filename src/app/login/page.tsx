"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Login() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok) {
        if (data.requireOtp) {
          // Resend OTP and redirect to register page with verify step
          await fetch("/api/auth/resend-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: data.email })
          });
          router.push(`/register?step=verify&email=${encodeURIComponent(data.email)}`);
          return;
        }
        throw new Error(data.error);
      }

      // Save token
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      
      // Auto redirect based on role from Backend
      if (data.role === "ADMIN") {
        router.push("/dashboard/admin");
      } else {
        router.push("/dashboard/user");
      }
    } catch (err: any) {
      setError(err.message || "Email atau password salah");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-28 pb-space-2xl px-margin-sm md:px-margin flex flex-col items-center justify-center bg-soft-mist relative overflow-hidden">
        <div className="relative z-10 w-full max-w-md p-space-lg md:p-space-xl rounded-[28px] border border-carbon bg-paper-white shadow-[4px_4px_0px_#000000]">
          <h1 className="font-heading-lg text-heading-lg text-carbon mb-space-sm text-center">Masuk ke Ruang Kerja</h1>
          <p className="font-body-md text-body-md text-on-surface-variant text-center mb-space-lg">
            Akses dashboard PernahGa untuk mengelola asisten AI bisnis Anda.
          </p>

          {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-xl border border-red-300 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-md text-label-md text-carbon">Email</label>
              <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop" placeholder="Masukkan email terdaftar" />
            </div>
            <div className="flex flex-col gap-space-xs">
              <div className="flex justify-between items-center">
                <label className="font-label-md text-label-md text-carbon">Password</label>
                <a href="/lupa-password" className="text-xs text-mint-pop hover:underline">Lupa password?</a>
              </div>
              <input required type="password" name="password" value={formData.password} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop" placeholder="Masukkan password" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-space-sm rounded-xl border border-carbon bg-sunburst text-carbon font-label-lg text-label-lg shadow-[2px_2px_0px_#000000] hover:bg-yellow-300 transition-all hover:-translate-y-0.5 mt-space-xs disabled:opacity-50">
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <p className="mt-space-md text-center font-body-sm text-body-sm text-on-surface-variant">
            Belum punya akun? <a href="/register" className="text-mint-pop font-bold hover:underline">Coba Gratis 3 Hari</a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
