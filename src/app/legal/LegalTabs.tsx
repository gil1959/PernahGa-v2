"use client";
import React, { useEffect, useState } from "react";

const TABS = [
  { label: "Kebijakan Privasi", anchor: "privasi" },
  { label: "Syarat & Ketentuan", anchor: "syarat" },
  { label: "Hak Penghapusan Data", anchor: "penghapusan-data" },
  { label: "SLA & Garansi Uptime", anchor: "sla" },
];

export default function LegalTabs() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = TABS.findIndex((t) => t.anchor === entry.target.id);
            if (idx !== -1) setActive(idx);
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );

    TABS.forEach((tab) => {
      const el = document.getElementById(tab.anchor);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollTo = (anchor: string, idx: number) => {
    setActive(idx);
    const el = document.getElementById(anchor);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 148;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <nav
      aria-label="Navigasi dokumen legal"
      className="sticky top-[72px] z-40 w-full bg-paper-white/95 backdrop-blur-md border-b border-carbon px-margin-sm md:px-margin py-3"
    >
      <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-2">
        {TABS.map((tab, idx) => (
          <button
            key={tab.anchor}
            type="button"
            onClick={() => scrollTo(tab.anchor, idx)}
            aria-current={active === idx ? "true" : undefined}
            className={`min-h-[40px] px-4 py-1.5 rounded-full border border-carbon font-label-md text-label-sm transition-colors ${
              active === idx
                ? "bg-carbon text-paper-white font-bold"
                : "bg-paper-white text-carbon hover:bg-soft-mist"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
