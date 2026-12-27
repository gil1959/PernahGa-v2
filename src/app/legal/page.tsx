import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import prisma from "@/lib/prisma";
import LegalTabs from "./LegalTabs";
import { headers } from "next/headers";
import Link from "next/link";
import { IconActivity, IconFileText, IconShield, IconTrash } from "@/components/Icons";
import { sanitizeHtml } from "@/lib/sanitize";

export const revalidate = 60;

export default async function LegalPage() {
  const headersList = await headers();
  const acceptLang = headersList.get("accept-language") || "id";
  const isEn = acceptLang.toLowerCase().startsWith("en");

  let privasi = null;
  let syarat = null;
  let hapus = null;
  let sla = null;

  try {
    [privasi, syarat, hapus, sla] = await Promise.all([
      prisma.pageContent.findUnique({ where: { slug: "legal-privasi" } }),
      prisma.pageContent.findUnique({ where: { slug: "legal-syarat" } }),
      prisma.pageContent.findUnique({ where: { slug: "legal-penghapusan" } }),
      prisma.pageContent.findUnique({ where: { slug: "legal-sla" } }),
    ]);
  } catch {
    // Fallback to default copy when database is unreachable during build
  }

  const getTitle = (page: { titleId?: string; titleEn?: string | null } | null, defaultId: string) =>
    isEn && page?.titleEn ? page.titleEn : page?.titleId || defaultId;
  const getContent = (page: { contentId?: string; contentEn?: string | null } | null) =>
    isEn && page?.contentEn ? page.contentEn : page?.contentId;

  const sections = [
    {
      id: "privasi",
      badgeBg: "bg-mint-pop",
      icon: IconShield,
      title: getTitle(privasi, "Kebijakan Privasi"),
      content: getContent(privasi),
      emptyText: "Dokumen kebijakan privasi sedang diperbarui.",
    },
    {
      id: "syarat",
      badgeBg: "bg-sunburst",
      icon: IconFileText,
      title: getTitle(syarat, "Syarat & Ketentuan Layanan"),
      content: getContent(syarat),
      emptyText: "Dokumen syarat dan ketentuan layanan sedang diperbarui.",
    },
    {
      id: "penghapusan-data",
      badgeBg: "bg-sky-wash",
      icon: IconTrash,
      title: getTitle(hapus, "Hak Penghapusan Data"),
      content: getContent(hapus),
      emptyText: "Informasi prosedur penghapusan data sedang diperbarui.",
    },
    {
      id: "sla",
      badgeBg: "bg-lavender",
      icon: IconActivity,
      title: getTitle(sla, "SLA & Garansi Uptime"),
      content: getContent(sla),
      emptyText: "Dokumen komitmen layanan (SLA) sedang diperbarui.",
    },
  ];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-[72px] pb-space-2xl">
        <section className="w-full bg-paper-white border-b border-carbon px-margin-sm md:px-margin py-space-xl">
          <div className="max-w-5xl mx-auto">
            <nav aria-label="Breadcrumb" className="font-label-sm text-label-sm text-on-surface-variant mb-4 flex items-center gap-2">
              <Link href="/" className="hover:text-carbon">Beranda</Link>
              <span>/</span>
              <span className="text-carbon font-bold">Informasi Legal</span>
            </nav>
            <h1 className="font-headline-lg text-headline-lg-mobile md:text-[52px] md:leading-[1.06] text-carbon uppercase tracking-tight mb-3">
              Informasi Legal
            </h1>
            <p className="font-body-lg text-body-md md:text-body-lg text-on-surface-variant max-w-[64ch]">
              Dokumen hukum, kebijakan privasi, syarat penggunaan, hak penghapusan data, dan komitmen layanan (SLA) PernahGa.
            </p>
          </div>
        </section>

        <LegalTabs />

        <div className="w-full max-w-5xl mx-auto px-margin-sm md:px-margin flex flex-col gap-10 pt-space-xl">
          {sections.map((sec) => {
            const SectionIcon = sec.icon;
            return (
              <section key={sec.id} id={sec.id} className="scroll-mt-40">
                <h2 className="font-headline-md text-headline-md text-carbon mb-4 flex items-center gap-3">
                  <span
                    className={`w-9 h-9 rounded-xl ${sec.badgeBg} border border-carbon inline-flex items-center justify-center text-carbon shrink-0`}
                    aria-hidden="true"
                  >
                    <SectionIcon className="w-4 h-4" />
                  </span>
                  {sec.title}
                </h2>
              <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6 sm:p-8">
                <div className="prose max-w-[70ch] text-on-surface prose-p:leading-[1.75] prose-headings:text-carbon">
                  {sec.content ? (
                    <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(sec.content) }} />
                  ) : (
                    <p className="text-on-surface-variant">{sec.emptyText}</p>
                  )}
                </div>
              </div>
            </section>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
}
