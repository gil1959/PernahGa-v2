import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminWebTickets() {
  const user = await getUserFromSession();
  if (!user || user.role !== "ADMIN") redirect("/login");

  const tickets = await prisma.webTicket.findMany({
    orderBy: { createdAt: 'desc' },
    include: { business: { include: { user: true } } }
  });

  return (
    <main className="w-full pt-20 px-gutter bg-surface min-h-screen">
          <div className="w-full max-w-7xl mx-auto flex flex-col gap-space-xl pb-10">
            <div className="bg-paper-white border border-carbon rounded-xl p-6 shadow-[4px_4px_0px_#000000]">
              <h2 className="text-xl font-bold mb-4 border-b border-carbon pb-2">Semua Request Pembuatan / Revisi Web</h2>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-carbon">
                    <th className="py-2">Klien</th>
                    <th className="py-2">Judul Request</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Tanggal</th>
                    <th className="py-2">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map(t => (
                    <tr key={t.id} className="border-b border-carbon/20">
                      <td className="py-3 font-semibold">{t.business.user.name} ({t.business.name})</td>
                      <td className="py-3">{t.title}</td>
                      <td className="py-3">
                         <span className="px-2 py-1 bg-yellow-200 text-yellow-800 text-xs rounded-full font-bold">{t.status}</span>
                      </td>
                      <td className="py-3 text-sm">{new Date(t.createdAt).toLocaleDateString()}</td>
                      <td className="py-3">
                        <button className="px-3 py-1 bg-carbon text-paper-white text-xs font-bold rounded-lg hover:bg-carbon/80">Proses</button>
                      </td>
                    </tr>
                  ))}
                  {tickets.length === 0 && (
                    <tr><td colSpan={5} className="py-4 text-center">Belum ada tiket masuk.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
  );
}
