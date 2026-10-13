import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminDashboard() {
  const user = await getUserFromSession();
  
  if (!user || user.role !== "ADMIN") {
    redirect("/login");
  }

  // Fetch real data
  const totalUsers = await prisma.user.count();
  const totalBusinesses = await prisma.business.count();
  
  const recentUsers = await prisma.user.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { business: true }
  });

  return (
    <main className="w-full pt-20 px-gutter bg-surface min-h-screen">
          <div className="w-full max-w-7xl mx-auto flex flex-col gap-space-xl pb-10">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-paper-white border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000]">
                <h3 className="text-sm font-bold text-on-surface-variant uppercase mb-2">Total Klien / User</h3>
                <p className="text-4xl font-black text-carbon">{totalUsers}</p>
              </div>
              <div className="bg-mint-pop border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000]">
                <h3 className="text-sm font-bold text-carbon uppercase mb-2">Total Bisnis Aktif</h3>
                <p className="text-4xl font-black text-carbon">{totalBusinesses}</p>
              </div>
              <div className="bg-sunburst border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000]">
                <h3 className="text-sm font-bold text-carbon uppercase mb-2">Status Sistem</h3>
                <p className="text-4xl font-black text-carbon">Aman / 99.9%</p>
              </div>
            </div>

            <div className="bg-paper-white border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000]">
              <h2 className="text-xl font-bold mb-4 border-b border-carbon pb-2">Pendaftar Terbaru</h2>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-carbon">
                    <th className="py-2">Nama</th>
                    <th className="py-2">Email</th>
                    <th className="py-2">Role</th>
                    <th className="py-2">Status Verifikasi</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map(u => (
                    <tr key={u.id} className="border-b border-carbon/20">
                      <td className="py-3 font-semibold">{u.name}</td>
                      <td className="py-3">{u.email}</td>
                      <td className="py-3">{u.role}</td>
                      <td className="py-3">
                        {u.emailVerified ? 
                          <span className="px-2 py-1 bg-green-200 text-green-800 text-xs rounded-full">Verified</span> : 
                          <span className="px-2 py-1 bg-red-200 text-red-800 text-xs rounded-full">Unverified</span>
                        }
                      </td>
                    </tr>
                  ))}
                  {recentUsers.length === 0 && (
                    <tr><td colSpan={4} className="py-4 text-center">Belum ada user.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </main>
  );
}
