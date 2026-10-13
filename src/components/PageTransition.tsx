"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Simple inline NProgress-style loader tanpa library eksternal
export default function PageTransition() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const bar = document.getElementById("pg-bar");
    if (!bar) return;
    bar.style.width = "0%";
    bar.style.opacity = "1";
    bar.style.transition = "none";

    // Animate to 70% quickly
    requestAnimationFrame(() => {
      bar.style.transition = "width 0.3s ease";
      bar.style.width = "70%";
    });

    const finish = setTimeout(() => {
      bar.style.transition = "width 0.2s ease, opacity 0.3s ease 0.2s";
      bar.style.width = "100%";
      setTimeout(() => { bar.style.opacity = "0"; }, 400);
    }, 300);

    return () => clearTimeout(finish);
  }, [pathname, searchParams]);

  return (
    <div
      id="pg-bar"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        height: "3px",
        width: "0%",
        background: "linear-gradient(90deg, #55db9c, #ffd731, #55db9c)",
        zIndex: 9999,
        opacity: 0,
        borderRadius: "0 2px 2px 0",
        boxShadow: "0 0 8px #55db9c",
        pointerEvents: "none",
      }}
    />
  );
}
