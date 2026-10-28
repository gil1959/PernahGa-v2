"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [activeSection, setActiveSection] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    // Cek auth status
    const token = document.cookie.includes("pg_token");
    const roleMatch = document.cookie.match(/role=([^;]+)/) || localStorage.getItem("role");
    
    if (token || localStorage.getItem("token")) {
      setIsLoggedIn(true);
      if (roleMatch) setUserRole(roleMatch as string);
      else if (localStorage.getItem("role")) setUserRole(localStorage.getItem("role") as string);
    }

    if (!isHome) { setActiveSection(""); return; }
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
    sections.forEach((id) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    
    const handleScroll = () => {
      // Jika scroll hampir sampai atas (hero section), paksa hilangkan state agar highlight kembali ke Beranda
      if (window.scrollY < window.innerHeight * 0.4) {
        setActiveSection("");
      }
    };
    window.addEventListener("scroll", handleScroll);
    
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isHome]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" && !activeSection;
    if (href.startsWith("/#")) return activeSection === href.replace("/#", "");
    return pathname === href;
  };

  const navLink = (href: string, label: string) => (
    <Link
      onClick={() => { if (href === "/") setActiveSection(""); }}
      className={`px-space-md py-space-xs rounded-full font-label-md text-label-md transition-all duration-150 ${
        isActive(href) ? "bg-carbon text-paper-white font-bold" : "text-on-surface-variant hover:text-carbon"
      }`}
      href={href}
    >
      {label}
    </Link>
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-sky-wash/90 backdrop-blur-md">
      <div className="bg-sunburst text-carbon py-space-xs px-margin-sm border-b border-carbon overflow-hidden">
        <div className="flex items-center justify-center gap-space-md whitespace-nowrap font-label-sm text-label-sm tracking-wide uppercase">
          <span className="flex items-center gap-space-xs font-bold">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
            <span>COBA GRATIS 3 HARI</span>
          </span>
          <span className="opacity-40">•</span>
          <span>ASISTEN AI KHUSUS UMKM</span>
          <span className="opacity-40">•</span>
          <span>INTEGRASI WHATSAPP &amp; INSTAGRAM</span>
          <span className="opacity-40">•</span>
          <span className="hidden sm:inline">RESPON INSTAN 24/7 OTOMATIS</span>
        </div>
      </div>
      <div className="h-20 w-full px-margin-sm lg:px-margin flex items-center justify-between gap-space-sm xl:gap-gutter">
        <Link className="flex items-center gap-space-sm group shrink-0" href="/">
          <div className="w-9 h-9 rounded-full border border-carbon overflow-hidden bg-mint-pop flex items-center justify-center group-hover:scale-105 transition-transform duration-200 shadow-[1px_1px_0px_#000000]">
            <img src="/logo.png" alt="PernahGa Logo" className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-headline-md text-headline-sm sm:text-headline-md tracking-tight text-carbon font-extrabold">PernahGa</span>
            <span className="font-label-sm text-label-sm bg-mint-pop text-carbon border border-carbon px-space-xs py-0 rounded-full leading-tight font-bold">.com</span>
          </div>
        </Link>
        <div className="hidden xl:flex items-center justify-center">
          <nav className="flex items-center gap-space-xs p-1.5 bg-paper-white border border-carbon rounded-full">
            {navLink("/", "Beranda")}
            {navLink("/#fitur", "Fitur")}
            {navLink("/#harga", "Harga")}
            {navLink("/#solusi-industri", "Solusi Industri")}
            {navLink("/blog", "Blog")}
            {navLink("/#faq", "FAQ")}
          </nav>
        </div>
        <div className="flex items-center gap-space-sm shrink-0">
          {isLoggedIn ? (
            <Link className="inline-flex items-center justify-center px-space-md py-2 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-electric-blue hover:text-carbon transition-all active:translate-y-0.5" href={userRole === "ADMIN" ? "/dashboard/admin" : "/dashboard/user"}>Dashboard</Link>
          ) : (
            <>
              <Link className="hidden sm:inline-flex items-center justify-center px-space-md py-2 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md hover:bg-soft-mist hover:text-on-surface transition-transform active:translate-y-0.5" href="/login">Masuk</Link>
              <Link className="inline-flex items-center justify-center px-space-sm sm:px-space-md py-2 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-sm sm:text-label-md hover:bg-electric-blue hover:text-carbon transition-all active:translate-y-0.5" href="/register">Coba Gratis 3 Hari</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
