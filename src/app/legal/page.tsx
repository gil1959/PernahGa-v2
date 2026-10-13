import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import prisma from "@/lib/prisma";
import LegalTabs from "./LegalTabs";
import { headers } from "next/headers";

export const revalidate = 60;

export default async function LegalPage() {
  const [privasi, syarat, hapus, sla] = await Promise.all([
    prisma.pageContent.findUnique({ where: { slug: "legal-privasi" } }),
    prisma.pageContent.findUnique({ where: { slug: "legal-syarat" } }),
    prisma.pageContent.findUnique({ where: { slug: "legal-penghapusan" } }),
    prisma.pageContent.findUnique({ where: { slug: "legal-sla" } }),
  ]);

  const headersList = await headers();
  const acceptLang = headersList.get('accept-language') || 'id';
  const isEn = acceptLang.toLowerCase().startsWith('en');

  const getTitle = (page: any, defaultId: string) => isEn && page?.titleEn ? page.titleEn : (page?.titleId || defaultId);
  const getContent = (page: any) => isEn && page?.contentEn ? page.contentEn : page?.contentId;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-soft-mist pt-28 pb-space-2xl">
        <div className="w-full max-w-7xl mx-auto px-margin-sm md:px-margin flex flex-col gap-space-xl">
          <div className="flex flex-col gap-space-xs text-center max-w-2xl mx-auto mb-space-lg">
            <h1 className="font-heading-2xl text-heading-2xl text-carbon">Informasi Legal</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              Dokumen hukum, kebijakan privasi, syarat penggunaan, dan komitmen layanan (SLA) dari PernahGa.
            </p>
          </div>
        </div>

        <LegalTabs />

        <div className="w-full max-w-5xl mx-auto px-margin-sm md:px-margin flex flex-col gap-space-2xl pt-space-xl">
          
          <div id="privasi" className="scroll-mt-32">
            <h2 className="font-heading-xl text-heading-xl text-carbon mb-space-md flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-mint-pop border border-carbon inline-block"></span>
              {getTitle(privasi, "Kebijakan Privasi")}
            </h2>
            <div className="bg-paper-white border border-carbon rounded-2xl p-space-lg md:p-space-xl shadow-[4px_4px_0px_#000000] prose max-w-none">
              {getContent(privasi) ? (
                <div dangerouslySetInnerHTML={{ __html: getContent(privasi) }} />
              ) : (
                <p>Belum ada konten privasi.</p>
              )}
            </div>
          </div>

          <div id="syarat" className="scroll-mt-32">
            <h2 className="font-heading-xl text-heading-xl text-carbon mb-space-md flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-sunburst border border-carbon inline-block"></span>
              {getTitle(syarat, "Syarat & Ketentuan Layanan")}
            </h2>
            <div className="bg-paper-white border border-carbon rounded-2xl p-space-lg md:p-space-xl shadow-[4px_4px_0px_#000000] prose max-w-none">
              {getContent(syarat) ? (
                <div dangerouslySetInnerHTML={{ __html: getContent(syarat) }} />
              ) : (
                <p>Belum ada konten syarat & ketentuan.</p>
              )}
            </div>
          </div>

          <div id="penghapusan-data" className="scroll-mt-32">
            <h2 className="font-heading-xl text-heading-xl text-carbon mb-space-md flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-electric-blue border border-carbon inline-block"></span>
              {getTitle(hapus, "Hak Penghapusan Data")}
            </h2>
            <div className="bg-paper-white border border-carbon rounded-2xl p-space-lg md:p-space-xl shadow-[4px_4px_0px_#000000] prose max-w-none">
              {getContent(hapus) ? (
                <div dangerouslySetInnerHTML={{ __html: getContent(hapus) }} />
              ) : (
                <p>Belum ada konten penghapusan data.</p>
              )}
            </div>
          </div>

          <div id="sla" className="scroll-mt-32">
            <h2 className="font-heading-xl text-heading-xl text-carbon mb-space-md flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-lavender border border-carbon inline-block"></span>
              {getTitle(sla, "SLA & Garansi Uptime")}
            </h2>
            <div className="bg-paper-white border border-carbon rounded-2xl p-space-lg md:p-space-xl shadow-[4px_4px_0px_#000000] prose max-w-none">
              {getContent(sla) ? (
                <div dangerouslySetInnerHTML={{ __html: getContent(sla) }} />
              ) : (
                <p>Belum ada konten SLA.</p>
              )}
            </div>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}