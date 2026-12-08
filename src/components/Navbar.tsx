"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconClose, IconMenu } from "@/components/Icons";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/#fitur", label: "Fitur" },
  { href: "/#harga", label: "Harga" },
  { href: "/#solusi-industri", label: "Solusi Industri" },
  { href: "/#faq", label: "FAQ" },
  { href: "/blog", label: "Blog" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [activeSection, setActiveSection] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(null);
  const mobileOpen = mobileOpenForPath === pathname;

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      const token = document.cookie.includes("pg_token");
      const roleMatch = document.cookie.match(/role=([^;]+)/);
      const savedRole = roleMatch?.[1] || localStorage.getItem("role") || "";

      if (token || localStorage.getItem("token")) {
        setIsLoggedIn(true);
        if (savedRole) setUserRole(savedRole);
      }
    }, 0);

    if (!isHome) {
      return () => {
        active = false;
        window.clearTimeout(timer);
      };
    }

    const sections = ["fitur", "harga", "solusi-industri", "faq", "uji-coba"];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    const handleScroll = () => {
      if (window.scrollY < window.innerHeight * 0.35) {
        setActiveSection("");
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      active = false;
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isHome]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpenForPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" && (!isHome || !activeSection);
    if (href.startsWith("/#")) return isHome && activeSection === href.replace("/#", "");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const dashboardHref = userRole === "ADMIN" ? "/dashboard/admin" : "/dashboard/user";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-sky-wash/95 backdrop-blur-md">
      <div className="h-[72px] max-w-7xl mx-auto px-margin-sm lg:px-margin flex items-center justify-between gap-4">
        <Link className="flex items-center gap-2.5 group shrink-0" href="/">
          <div className="w-9 h-9 rounded-full border border-carbon overflow-hidden bg-mint-pop flex items-center justify-center">
            <img src="/logo.png" alt="Logo PernahGa" className="w-full h-full object-cover" />
          </div>
          <span className="font-headline-md text-headline-sm sm:text-headline-md tracking-tight text-carbon font-extrabold">
            PernahGa
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (item.href === "/") setActiveSection("");
                }}
                className={`px-3.5 py-2 rounded-full font-label-md text-label-md transition-colors ${
                  active
                    ? "bg-carbon text-paper-white"
                    : "text-on-primary-fixed/85 hover:text-carbon hover:bg-paper-white/70"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {isLoggedIn ? (
            <Link
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-primary hover:border-primary transition-colors"
              href={dashboardHref}
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md hover:bg-soft-mist transition-colors"
                href="/login"
              >
                Masuk
              </Link>
              <Link
                className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md shadow-[2px_2px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors"
                href="/register"
              >
                Coba Gratis 3 Hari
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpenForPath((prev) => (prev === pathname ? null : pathname))}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-carbon bg-paper-white text-carbon hover:bg-soft-mist transition-colors"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          >
            {mobileOpen ? <IconClose className="w-5 h-5" /> : <IconMenu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-carbon bg-sky-wash px-margin-sm py-4"
        >
          <nav aria-label="Menu seluler" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (item.href === "/") setActiveSection("");
                    setMobileOpenForPath(null);
                  }}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl font-label-md text-label-md flex items-center justify-between transition-colors ${
                    active
                      ? "bg-carbon text-paper-white font-bold"
                      : "text-carbon hover:bg-paper-white/70"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 pt-4 border-t border-carbon/15 flex flex-col sm:flex-row gap-2.5">
            {isLoggedIn ? (
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpenForPath(null)}
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md"
              >
                Buka Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpenForPath(null)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpenForPath(null)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md shadow-[2px_2px_0px_#ffd731]"
                >
                  Coba Gratis 3 Hari
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
