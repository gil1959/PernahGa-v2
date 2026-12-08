import type { Metadata } from "next";
import "./globals.css";
import "./fonts.css";
import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://pernahga.com"),
  title: "PernahGa | Asisten AI untuk WhatsApp dan Instagram Bisnis",
  description:
    "Otomasi layanan pelanggan WhatsApp, penjadwalan konten Instagram, dan website bisnis kustom berbasis AI untuk UMKM. Coba gratis 3 hari.",
  icons: {
    icon: "/favicon.ico",
    apple: "/logo.png",
  },
  openGraph: {
    title: "PernahGa | Asisten AI untuk WhatsApp dan Instagram Bisnis",
    description:
      "Balas chat pelanggan otomatis 24/7, jadwalkan konten Instagram, dan kelola website bisnis terpadu dalam satu dashboard.",
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "Logo PernahGa",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "PernahGa | Asisten AI untuk WhatsApp dan Instagram Bisnis",
    description:
      "Otomasi layanan pelanggan WhatsApp, penjadwalan konten Instagram, dan website bisnis kustom berbasis AI untuk UMKM.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased font-body-md text-body-md bg-background text-on-surface">
        <Suspense fallback={null}>
          <PageTransition />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
