import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { formatRupiah } from "@/lib/sanitize";
import { IconArrowLeft, IconReceipt } from "@/components/Icons";

export default async function AdminRevenuePage() {
  const user = await getUserFromSession();
  if (!user || user.role !== "ADMIN") redirect("/login");

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const paidOrders = orders.filter((o) => o.paymentStatus === "PAID");
  const pendingOrders = orders.filter((o) => o.paymentStatus === "PENDING");
  const totalRevenue = paidOrders.reduce((acc, o) => acc + o.amount, 0);

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-3"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Ringkasan Sistem
        </Link>
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Penagihan &amp; Pendapatan Midtrans
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Riwayat transaksi paket layanan AI dan jasa publikasi Google Play Store.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
              Total Pendapatan Lunas
            </h2>
            <IconReceipt className="w-4 h-4 text-primary" />
          </div>
          <p className="text-2xl font-extrabold text-carbon tabular-nums">
            {formatRupiah(totalRevenue)}
          </p>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6">
          <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider mb-2">
            Transaksi Lunas
          </h2>
          <p className="text-2xl font-extrabold text-carbon tabular-nums">{paidOrders.length}</p>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6">
          <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider mb-2">
            Menunggu Pembayaran
          </h2>
          <p className="text-2xl font-extrabold text-carbon tabular-nums">{pendingOrders.length}</p>
        </div>
      </div>

      <div className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-carbon/15 flex items-center justify-between">
          <h2 className="font-headline-sm text-headline-sm text-carbon">Transaksi Terbaru</h2>
          <Link
            href="/dashboard/admin/settings"
            className="text-xs font-bold text-primary hover:underline"
          >
            Pengaturan Midtrans
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-carbon/20 bg-surface-container-low text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                <th className="py-3 px-6">Kode Order</th>
                <th className="py-3 px-6">Pemesan</th>
                <th className="py-3 px-6">Paket</th>
                <th className="py-3 px-6">Nominal</th>
                <th className="py-3 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-carbon/10 text-sm">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-surface-container-low/50">
                  <td className="py-3.5 px-6 font-bold text-carbon tabular-nums">
                    {order.orderCode}
                  </td>
                  <td className="py-3.5 px-6">
                    <p className="font-semibold text-carbon">{order.customerName}</p>
                    <p className="text-xs text-on-surface-variant">{order.customerEmail}</p>
                  </td>
                  <td className="py-3.5 px-6">
                    <p className="font-semibold text-carbon">{order.packageName}</p>
                    <p className="text-xs text-on-surface-variant">
                      {order.category === "PLAYSTORE_UPLOAD" ? "Upload Play Store" : "Layanan AI"}
                    </p>
                  </td>
                  <td className="py-3.5 px-6 font-bold text-carbon tabular-nums">
                    {formatRupiah(order.amount)}
                  </td>
                  <td className="py-3.5 px-6">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        order.paymentStatus === "PAID"
                          ? "bg-mint-pop/40 border-carbon/40 text-carbon"
                          : "bg-sunburst/40 border-carbon/30 text-carbon"
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 px-6 text-center text-on-surface-variant">
                    Belum ada transaksi Midtrans tercatat.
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
