"use client";

import { useEffect, useRef, useState } from "react";
import type { PegaSceneController } from "@/lib/pega-scene";
import { IconPause, IconPlay } from "@/components/Icons";

export default function PegaScene() {
  const stage = useRef<HTMLDivElement>(null);
  const controller = useRef<PegaSceneController | null>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void import("@/lib/pega-scene")
          .then(({ createPegaScene }) => {
            if (cancelled) return;
            controller.current = createPegaScene(element);
            setReady(Boolean(controller.current));
          })
          .catch(() => {
            // Illustrated fallback stays visible when WebGL is unavailable.
          });
      },
      { rootMargin: "150px" }
    );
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
      <div
        className="pega-stage"
        ref={stage}
        role="img"
        aria-label="Pega, asisten robot 3D berwarna mint, ditemani balon chat WhatsApp dan kalender Instagram"
      >
        <div className={`pega-fallback${ready ? " pega-fallback-hidden" : ""}`} aria-hidden="true">
          <div className="pega-fallback-antenna" />
          <div className="pega-fallback-head">
            <span />
            <span />
            <i />
          </div>
          <div className="pega-fallback-body">
            <svg className="w-6 h-6 text-carbon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <div className="pega-fallback-shadow" />
        </div>
      </div>

      <div className="pega-world-footer">
        <span className="font-label-sm text-label-sm">Pega — Asisten AI 24/7</span>
        {ready && (
          <button
            type="button"
            className="pega-motion-toggle font-label-sm text-label-sm"
            onClick={toggleMotion}
            aria-pressed={paused}
            aria-label={paused ? "Putar animasi Pega" : "Jeda animasi Pega"}
          >
            {paused ? <IconPlay className="w-3.5 h-3.5" /> : <IconPause className="w-3.5 h-3.5" />}
            <span>{paused ? "Putar" : "Jeda"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
