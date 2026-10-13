"use client";
import React, { useState } from "react";

export default function LegalTabs() {
  const tabs = [
    { label: "Kebijakan Privasi", anchor: "privasi" },
    { label: "Syarat & Ketentuan", anchor: "syarat" },
    { label: "Hak Penghapusan Data", anchor: "penghapusan-data" },
    { label: "SLA & Garansi Uptime", anchor: "sla" },
  ];
  const [active, setActive] = useState(0);

  const scrollTo = (anchor: string, idx: number) => {
    setActive(idx);
    const el = document.getElementById(anchor);
    if (el) {
      const offset = 100;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <section className="sticky top-20 z-40 w-full bg-paper-white/95 backdrop-blur-md border-b border-carbon px-margin-sm md:px-margin py-space-sm shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex flex-wrap items-center gap-space-xs md:gap-space-sm">
          {tabs.map((tab, idx) => (
            <button
              key={idx}
              onClick={() => scrollTo(tab.anchor, idx)}
              className={
                "px-space-md py-space-xs rounded-full border border-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000000] transition-all hover:-translate-y-0.5 " +
                (active === idx
                  ? "bg-carbon text-paper-white"
                  : "bg-paper-white text-carbon hover:bg-soft-mist")
              }
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}