"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  IconCalendar,
  IconClose,
  IconGlobe,
  IconLayoutGrid,
  IconLogOut,
  IconMenu,
  IconMessageSquare,
  IconReceipt,
  IconSettings,
} from "@/components/Icons";

const PRIMARY_LINKS = [
  { href: "/dashboard/user", icon: IconLayoutGrid, label: "Ringkasan Bisnis" },
  { href: "/dashboard/user/wa-cs", icon: IconMessageSquare, label: "WhatsApp AI CS" },
  { href: "/dashboard/user/ig-content", icon: IconCalendar, label: "Konten Instagram" },
  { href: "/dashboard/user/custom-web", icon: IconGlobe, label: "Website Bisnis" },
];

const SECONDARY_LINKS = [
  { href: "/dashboard/user/billing", icon: IconReceipt, label: "Tagihan & Paket" },
  { href: "/dashboard/user/settings", icon: IconSettings, label: "Pengaturan Akun" },
];

export default function UserSidebar() {
  const pathname = usePathname();
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(null);
  const mobileOpen = mobileOpenForPath === pathname;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpenForPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleLogout = () => {
    document.cookie = "pg_token=; Max-Age=0; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  };

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="p-5">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-mint-pop border border-carbon overflow-hidden flex items-center justify-center">
              <img src="/logo.png" alt="Logo PernahGa" className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="font-headline-sm text-headline-sm tracking-tight text-carbon block leading-none">
                PernahGa
              </span>
              <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                Workspace Klien
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpenForPath(null)}
            className="lg:hidden w-10 h-10 rounded-lg border border-carbon/20 flex items-center justify-center text-carbon hover:bg-soft-mist"
            aria-label="Tutup menu sidebar"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Menu workspace klien" className="flex flex-col gap-1">
          {PRIMARY_LINKS.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`min-h-[42px] flex items-center gap-3 px-3.5 py-2 rounded-xl font-label-md text-label-sm transition-colors ${
                  active
                    ? "bg-mint-pop/45 text-carbon border border-carbon font-bold"
                    : "text-on-surface-variant hover:bg-soft-mist/80 hover:text-carbon border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}

          <div className="my-3 border-t border-carbon/15" />

          {SECONDARY_LINKS.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`min-h-[42px] flex items-center gap-3 px-3.5 py-2 rounded-xl font-label-md text-label-sm transition-colors ${
                  active
                    ? "bg-mint-pop/45 text-carbon border border-carbon font-bold"
                    : "text-on-surface-variant hover:bg-soft-mist/80 hover:text-carbon border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-5 border-t border-carbon/15 flex flex-col gap-2">
        <Link
          className="min-h-[40px] flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors w-full"
          href="/"
        >
          <IconGlobe className="w-4 h-4" />
          <span>Lihat Situs Utama</span>
        </Link>
        <button
          type="button"
          className="min-h-[40px] flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-carbon/30 text-carbon font-label-md text-label-sm hover:bg-soft-mist transition-colors w-full"
          onClick={handleLogout}
        >
          <IconLogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 bg-paper-white border-b border-carbon/20 px-4 flex items-center justify-between">
        <Link href="/dashboard/user" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-mint-pop border border-carbon overflow-hidden">
            <img src="/logo.png" alt="Logo PernahGa" className="w-full h-full object-cover" />
          </div>
          <span className="font-headline-sm text-base text-carbon font-bold">PernahGa</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpenForPath(pathname)}
          className="w-11 h-11 rounded-xl border border-carbon/30 flex items-center justify-center text-carbon hover:bg-soft-mist"
          aria-expanded={mobileOpen}
          aria-label="Buka menu dashboard"
        >
          <IconMenu className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-carbon/50"
            onClick={() => setMobileOpenForPath(null)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-paper-white border-r border-carbon overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block fixed left-0 top-0 h-full w-64 bg-paper-white border-r border-carbon/20 z-40 overflow-y-auto">
        {navContent}
      </aside>
    </>
  );
}
