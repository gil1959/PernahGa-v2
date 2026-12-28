import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import prisma from "@/lib/prisma";
import { IconArrowLeft, IconCheckCircle, IconShield, IconTrash } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Penghapusan Data Pengguna (User Data Deletion) | PernahGa",
  description:
    "Panduan resmi penghapusan data akun dan integrasi Facebook, Instagram, serta WhatsApp pada platform PernahGa, beserta pelacakan status permintaan penghapusan data.",
  robots: { index: true, follow: true },
};

export const dynamic = "force-dynamic";

export default async function DataDeletionPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  const cleanCode = typeof code === "string" ? code.trim().slice(0, 64) : "";

  let deletionRecord = null;
  if (cleanCode) {
    try {
      deletionRecord = await prisma.metaDeletionRequest.findUnique({
        where: { confirmationCode: cleanCode },
      });
    } catch {
      deletionRecord = null;
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-[72px] pb-space-2xl">
        <section className="w-full bg-paper-white border-b border-carbon px-margin-sm md:px-margin py-space-xl">
          <div className="max-w-4xl mx-auto">
            <Link
              href="/legal"
              className="inline-flex items-center gap-1.5 font-label-sm text-xs text-primary hover:underline mb-4"
            >
              <IconArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Informasi Legal</span>
            </Link>
            <h1 className="font-headline-lg text-headline-lg-mobile md:text-[46px] md:leading-[1.06] text-carbon uppercase tracking-tight mb-3">
              Penghapusan Data Pengguna
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-[64ch]">
              Informasi prosedur penghapusan data akun dan pencabutan akses integrasi Meta
              (Facebook, Instagram, dan WhatsApp) pada layanan PernahGa.
            </p>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-margin-sm md:px-margin pt-space-xl space-y-6">
          {cleanCode && (
            <section className="bg-paper-white border-2 border-carbon rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-mint-pop border border-carbon flex items-center justify-center text-carbon shrink-0">
                  <IconCheckCircle className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-headline-sm text-lg text-carbon">
                    Status Permintaan Penghapusan Data
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Kode Konfirmasi: <strong className="font-mono text-carbon">{cleanCode}</strong>
                  </p>
                </div>
              </div>

              {deletionRecord ? (
                <div className="p-4 rounded-xl bg-mint-pop/20 border border-carbon/20 text-sm text-carbon space-y-1.5">
                  <p>
                    <strong>Status:</strong>{" "}
                    <span className="px-2.5 py-0.5 rounded-full bg-mint-pop border border-carbon text-xs font-bold">
                      {deletionRecord.status === "COMPLETED"
                        ? "Selesai Dihapus (Completed)"
                        : deletionRecord.status}
                    </span>
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    Seluruh token akses dan keterhubungan akun Meta terkait permintaan ini telah
                    dihapus dari sistem PernahGa pada{" "}
                    {new Date(deletionRecord.createdAt).toLocaleString("id-ID", {
                      dateStyle: "long",
                      timeStyle: "short",
                    })}
                    .
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-surface-container-low border border-carbon/20 text-sm text-on-surface-variant">
                  Kode konfirmasi tidak ditemukan pada catatan sistem. Jika Anda mengajukan
                  penghapusan data secara manual, silakan hubungi tim privasi kami di bawah ini.
                </div>
              )}
            </section>
          )}

          <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-sky-wash border border-carbon flex items-center justify-center text-carbon shrink-0">
                <IconTrash className="w-4 h-4" />
              </span>
              <h2 className="font-headline-sm text-xl text-carbon">
                Cara Menghapus Data Integrasi Facebook &amp; Instagram
              </h2>
            </div>

            <ol className="list-decimal pl-5 space-y-3 text-sm text-carbon leading-relaxed">
              <li>
                Buka pengaturan akun Facebook Anda melalui menu{" "}
                <strong>Pengaturan &amp; Privasi → Pengaturan → Integrasi Bisnis</strong> (atau{" "}
                <em>Settings &amp; Privacy → Settings → Business Integrations</em>).
              </li>
              <li>
                Temukan aplikasi <strong>PernahGa</strong> pada daftar aplikasi aktif, lalu klik{" "}
                <strong>Hapus / Remove</strong>.
              </li>
              <li>
                Meta akan secara otomatis mengirimkan sinyal pencabutan akses (<em>Deauthorize</em>{" "}
                dan <em>Data Deletion Callback</em>) ke server PernahGa untuk menghapus token akses
                serta data akun sosial media yang terhubung.
              </li>
              <li>
                Anda akan menerima kode konfirmasi dan tautan status pada halaman ini sebagai bukti
                penghapusan data.
              </li>
            </ol>
          </section>

          <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-sunburst border border-carbon flex items-center justify-center text-carbon shrink-0">
                <IconShield className="w-4 h-4" />
              </span>
              <h2 className="font-headline-sm text-xl text-carbon">
                Penghapusan Penuh Akun PernahGa
              </h2>
            </div>

            <p className="text-sm text-on-surface-variant leading-relaxed">
              Untuk meminta penghapusan permanen seluruh akun PernahGa beserta riwayat profil,
              pengaturan bisnis, dan data integrasi yang tersimpan, kirimkan permintaan melalui
              email terdaftar Anda ke{" "}
              <strong className="text-carbon">pernahgaofficial@gmail.com</strong> dengan subjek{" "}
              <strong className="text-carbon">Permintaan Penghapusan Data Akun</strong>. Permintaan
              akan diproses maksimal 3 hari kerja.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
