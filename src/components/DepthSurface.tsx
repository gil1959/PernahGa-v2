"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/** Delegates a subtle perspective effect to explicitly marked presentation cards. */
export default function DepthSurface({ children }: { children: ReactNode }) {
  const active = useRef<HTMLElement | null>(null);

  function reset() {
    active.current?.style.removeProperty("--tilt-x");
    active.current?.style.removeProperty("--tilt-y");
    active.current = null;
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-depth]");
    if (target !== active.current) reset();
    if (!target) return;
    active.current = target;
    const bounds = target.getBoundingClientRect();
    const x = Math.max(-0.5, Math.min(0.5, (event.clientX - bounds.left) / bounds.width - 0.5));
    const y = Math.max(-0.5, Math.min(0.5, (event.clientY - bounds.top) / bounds.height - 0.5));
    target.style.setProperty("--tilt-x", `${-y * 5}deg`);
    target.style.setProperty("--tilt-y", `${x * 5}deg`);
  }

  return <div className="home-depth" onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>{children}</div>;
}
