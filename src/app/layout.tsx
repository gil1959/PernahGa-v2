import type { Metadata } from "next";
import "./globals.css";
import "./fonts.css";
import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "PernahGa | Asisten AI untuk WhatsApp dan Instagram Bisnis",
  description: "Otomasi layanan pelanggan WhatsApp, penjadwalan konten Instagram, dan website bisnis kustom berbasis AI untuk UMKM. Coba gratis 3 hari.",
  icons: {
    icon: "/favicon.ico",
    apple: "/logo.png",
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
      <body className="antialiased bg-background text-on-surface">
        <Suspense fallback={null}>
          <PageTransition />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
