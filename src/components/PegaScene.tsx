"use client";

import { useEffect, useRef, useState } from "react";
import type { PegaSceneController } from "@/lib/pega-scene";

export default function PegaScene() {
  const stage = useRef<HTMLDivElement>(null);
  const controller = useRef<PegaSceneController | null>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("@/lib/pega-scene").then(({ createPegaScene }) => {
        if (cancelled) return;
        controller.current = createPegaScene(element);
        setReady(Boolean(controller.current));
      }).catch(() => {
        // The illustrated fallback stays visible if WebGL or the chunk is unavailable.
      });
    }, { rootMargin: "150px" });
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  function toggleMotion() {
    const next = !paused;
    setPaused(next);
    controller.current?.setPaused(next);
  }

  return (
    <div className="pega-world">
      <div className="pega-world-orbit" aria-hidden="true" />
      <div className="pega-world-label font-label-sm text-label-sm">
        <span className="pega-status-dot" /> KENALAN SAMA PEGA
      </div>
      <div className="pega-stage" ref={stage} role="img" aria-label="Pega, asisten robot 3D berwarna mint, ditemani balon chat dan kalender Instagram">
        <div className={`pega-fallback${ready ? " pega-fallback-hidden" : ""}`} aria-hidden="true">
          <div className="pega-fallback-antenna" />
          <div className="pega-fallback-head"><span /><span /><i /></div>
          <div className="pega-fallback-body"><span>✦</span></div>
          <div className="pega-fallback-shadow" />
        </div>
      </div>
      <div className="pega-sticker pega-sticker-chat font-label-sm text-label-sm" aria-hidden="true">
        <span className="pega-sticker-icon">↗</span>
        <div>Chat dibalas.<span>Pelanggan happy!</span></div>
      </div>
      <div className="pega-sticker pega-sticker-social font-label-sm text-label-sm" aria-hidden="true">
        <span className="pega-sticker-icon">✓</span>
        <div>Konten terjadwal.<span>Bisnis tetap jalan.</span></div>
      </div>
      <div className="pega-world-footer">
        <span className="font-label-sm text-label-sm">Asisten kecil. Bantuan besar.</span>
        {ready && (
          <button type="button" className="pega-motion-toggle font-label-sm text-label-sm" onClick={toggleMotion} aria-pressed={paused} aria-label={paused ? "Putar animasi Pega" : "Jeda animasi Pega"}>
            <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span> {paused ? "Putar" : "Jeda"}
          </button>
        )}
      </div>
    </div>
  );
}
