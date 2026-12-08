import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { IconArrowLeft, IconReceipt } from "@/components/Icons";

export default async function AdminRevenue() {
  const user = await getUserFromSession();
  if (!user || user.role !== "ADMIN") redirect("/login");

  return (
    <main className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-3"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Ringkasan Sistem
        </Link>
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Penagihan &amp; Pendapatan
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Rekapitulasi langganan klien, status pembayaran, dan histori invoice.
        </p>
      </div>

      <div className="bg-paper-white border border-carbon/20 rounded-2xl p-8 flex flex-col items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-sunburst border border-carbon flex items-center justify-center text-carbon">
          <IconReceipt className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-carbon mb-1">
            Modul Pembukuan &amp; Invoice Otomatis
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[56ch]">
            Laporan pendapatan bulanan dan status tagihan per klien akan terhubung setelah gateway pembayaran aktif. Untuk mengubah paket klien saat ini, gunakan menu Manajemen Klien.
          </p>
        </div>
        <Link
          href="/dashboard/admin/clients"
          className="min-h-[40px] inline-flex items-center px-5 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-sm hover:bg-primary transition-colors"
        >
          Buka Manajemen Klien
        </Link>
      </div>
    </main>
  );
}
