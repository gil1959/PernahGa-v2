import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminWebTickets() {
  const user = await getUserFromSession();
  if (!user || user.role !== "ADMIN") redirect("/login");

  const tickets = await prisma.webTicket.findMany({
    orderBy: { createdAt: "desc" },
    include: { business: { include: { user: true } } },
  });

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Tiket Website Kustom
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Daftar permintaan pembuatan dan revisi website dari seluruh klien.
        </p>
      </div>

      <div className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-carbon/15 flex items-center justify-between">
          <h2 className="font-headline-sm text-headline-sm text-carbon">Antrean Request Web</h2>
          <span className="text-xs font-bold text-on-surface-variant tabular-nums">
            {tickets.length} tiket
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-carbon/20 bg-surface-container-low text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                <th className="py-3 px-6">Klien</th>
                <th className="py-3 px-6">Judul Request</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-carbon/10 text-sm">
              {tickets.map((t) => (
                <tr key={t.id} className="hover:bg-surface-container-low/50">
                  <td className="py-3.5 px-6 font-semibold text-carbon">
                    {t.business.user.name} <span className="text-on-surface-variant font-normal">({t.business.name})</span>
                  </td>
                  <td className="py-3.5 px-6 text-carbon">{t.title}</td>
                  <td className="py-3.5 px-6">
                    <span className="px-2.5 py-0.5 bg-sunburst/50 text-carbon border border-carbon/30 text-xs rounded-full font-bold">
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-on-surface-variant tabular-nums">
                    {new Date(t.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
              {tickets.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 px-6 text-center text-on-surface-variant">
                    Belum ada tiket website yang masuk.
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
