"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function PageTransition() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const bar = document.getElementById("pg-bar");
    if (!bar) return;
    bar.style.width = "0%";
    bar.style.opacity = "1";
    bar.style.transition = "none";

    requestAnimationFrame(() => {
      bar.style.transition = "width 240ms cubic-bezier(0.16, 1, 0.3, 1)";
      bar.style.width = "72%";
    });

    const finish = setTimeout(() => {
      bar.style.transition = "width 180ms ease-out, opacity 220ms ease 180ms";
      bar.style.width = "100%";
      setTimeout(() => {
        bar.style.opacity = "0";
      }, 360);
    }, 240);

    return () => clearTimeout(finish);
  }, [pathname, searchParams]);

  return (
    <div
      id="pg-bar"
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        height: "2px",
        width: "0%",
        backgroundColor: "var(--color-ink)",
        zIndex: 9999,
        opacity: 0,
        pointerEvents: "none",
      }}
    />
  );
}
