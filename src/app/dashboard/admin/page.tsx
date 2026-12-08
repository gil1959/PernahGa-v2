import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { IconActivity, IconBriefcase, IconUsers } from "@/components/Icons";

export default async function AdminDashboard() {
  const user = await getUserFromSession();

  if (!user || user.role !== "ADMIN") {
    redirect("/login");
  }

  const totalUsers = await prisma.user.count();
  const totalBusinesses = await prisma.business.count();

  const recentUsers = await prisma.user.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { business: true },
  });

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-carbon/15 pb-5">
        <div>
          <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
            Ringkasan Sistem
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Statistik klien terdaftar, bisnis aktif, dan status layanan inti PernahGa.
          </p>
        </div>
        <Link
          href="/dashboard/admin/clients"
          className="min-h-[40px] inline-flex items-center px-4 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors self-start sm:self-auto"
        >
          Kelola Semua Klien
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
              Total Klien / User
            </h2>
            <IconUsers className="w-4 h-4 text-primary shrink-0" />
          </div>
          <p className="text-3xl font-extrabold text-carbon tabular-nums">{totalUsers}</p>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
              Total Bisnis Aktif
            </h2>
            <IconBriefcase className="w-4 h-4 text-primary shrink-0" />
          </div>
          <p className="text-3xl font-extrabold text-carbon tabular-nums">{totalBusinesses}</p>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
              Status Sistem
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-mint-pop/40 border border-carbon text-[11px] font-bold text-carbon">
              <IconActivity className="w-3 h-3" />
              Normal
            </span>
          </div>
          <p className="text-3xl font-extrabold text-carbon tabular-nums">99.9%</p>
        </div>
      </div>

      <div className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-carbon/15 flex items-center justify-between">
          <h2 className="font-headline-sm text-headline-sm text-carbon">Pendaftar Terbaru</h2>
          <Link href="/dashboard/admin/clients" className="text-xs font-bold text-primary hover:underline">
            Lihat Semua
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-carbon/20 bg-surface-container-low text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                <th className="py-3 px-6">Nama</th>
                <th className="py-3 px-6">Email</th>
                <th className="py-3 px-6">Role</th>
                <th className="py-3 px-6">Status Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-carbon/10 text-sm">
              {recentUsers.map((u) => (
                <tr key={u.id} className="hover:bg-surface-container-low/50">
                  <td className="py-3.5 px-6 font-semibold text-carbon">{u.name}</td>
                  <td className="py-3.5 px-6 text-on-surface-variant">{u.email}</td>
                  <td className="py-3.5 px-6 font-label-sm text-xs text-carbon">{u.role}</td>
                  <td className="py-3.5 px-6">
                    {u.emailVerified ? (
                      <span className="px-2.5 py-0.5 bg-mint-pop/35 text-carbon border border-carbon/30 text-xs font-bold rounded-full">
                        Verified
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 bg-error-container text-on-error-container border border-error/40 text-xs font-bold rounded-full">
                        Unverified
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {recentUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 px-6 text-center text-on-surface-variant">
                    Belum ada pengguna terdaftar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
