"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  IconCalendar,
  IconClose,
  IconGlobe,
  IconLayoutGrid,
  IconLock,
  IconLogOut,
  IconMenu,
  IconMessageSquare,
  IconReceipt,
  IconSettings,
  IconSmartphone,
} from "@/components/Icons";

type UserMini = {
  name: string;
  email: string;
  avatarUrl?: string | null;
  business?: {
    name: string;
    plan: string;
    waCsUnlocked?: boolean;
    igContentUnlocked?: boolean;
    customWebUnlocked?: boolean;
    waCredits?: number;
    igCredits?: number;
  } | null;
};

const SECONDARY_LINKS = [
  { href: "/dashboard/user/billing", icon: IconReceipt, label: "Tagihan & Paket" },
  { href: "/dashboard/user/settings", icon: IconSettings, label: "Pengaturan Akun" },
];

export default function UserSidebar() {
  const pathname = usePathname();
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(null);
  const mobileOpen = mobileOpenForPath === pathname;
  const [user, setUser] = useState<UserMini | null>(null);

  useEffect(() => {
    fetch("/api/user/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => null);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpenForPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.href = "/login";
  };

  const waUnlocked = Boolean(user?.business?.waCsUnlocked);
  const igUnlocked = Boolean(user?.business?.igContentUnlocked);
  const webUnlocked = Boolean(user?.business?.customWebUnlocked);

  const primaryLinks = [
    {
      href: "/dashboard/user",
      icon: IconLayoutGrid,
      label: "Ringkasan Bisnis",
      locked: false,
      badge: "",
    },
    {
      href: "/dashboard/user/playstore-uploads",
      icon: IconSmartphone,
      label: "Upload Aplikasi",
      locked: false,
      badge: "",
    },
    {
      href: "/dashboard/user/wa-cs",
      icon: IconMessageSquare,
      label: "WhatsApp AI CS",
      locked: !waUnlocked,
      badge: waUnlocked ? `${user?.business?.waCredits ?? 0}` : "Terkunci",
    },
    {
      href: "/dashboard/user/ig-content",
      icon: IconCalendar,
      label: "Konten Instagram",
      locked: !igUnlocked,
      badge: igUnlocked ? `${user?.business?.igCredits ?? 0}` : "Terkunci",
    },
    {
      href: "/dashboard/user/custom-web",
      icon: IconGlobe,
      label: "Website Bisnis",
      locked: !webUnlocked,
      badge: webUnlocked ? "" : "Soon",
    },
  ];

  const initials = (user?.name || "U").trim().slice(0, 1).toUpperCase();

  const navContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="p-5">
        <div className="flex items-center justify-between mb-5">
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

        {user && (
          <Link
            href="/dashboard/user/settings"
            className="mb-5 flex items-center gap-3 p-2.5 rounded-2xl bg-surface-container-low border border-carbon/15 hover:border-carbon/40 transition-colors"
          >
            <div className="w-10 h-10 rounded-full border border-carbon bg-sky-wash overflow-hidden flex items-center justify-center shrink-0">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-bold text-sm text-carbon">{initials}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-carbon truncate">{user.name}</p>
              <p className="text-[11px] text-on-surface-variant truncate">
                Paket {user.business?.plan || "FREE"}
              </p>
            </div>
          </Link>
        )}

        <nav aria-label="Menu workspace klien" className="flex flex-col gap-1">
          {primaryLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;

            if (link.locked) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  title="Terkunci — sesuaikan dengan paket Anda"
                  className="min-h-[42px] flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl font-label-md text-label-sm text-on-surface-variant/70 bg-surface-container-low/60 border border-dashed border-carbon/15 hover:border-carbon/35 transition-colors"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0 opacity-70" />
                    <span className="truncate">{link.label}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-soft-mist border border-carbon/20 text-[10px] font-bold text-carbon/75 shrink-0">
                    <IconLock className="w-2.5 h-2.5" />
                    <span>{link.badge}</span>
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`min-h-[42px] flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl font-label-md text-label-sm transition-colors ${
                  active
                    ? "bg-mint-pop/45 text-carbon border border-carbon font-bold"
                    : "text-on-surface-variant hover:bg-soft-mist/80 hover:text-carbon border border-transparent"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{link.label}</span>
                </span>
                {link.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-sky-wash border border-carbon/25 text-[10px] font-bold text-carbon tabular-nums shrink-0">
                    {link.badge}
                  </span>
                )}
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

      <aside className="hidden lg:block fixed left-0 top-0 h-full w-64 bg-paper-white border-r border-carbon/20 z-40 overflow-y-auto">
        {navContent}
      </aside>
    </>
  );
}
