"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        container: HTMLElement,
        params: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
          "error-callback": () => void;
        }
      ) => number;
      reset: (widgetId?: number) => void;
    };
  }
}

type RecaptchaWidgetProps = {
  onTokenChange: (token: string) => void;
  resetSignal?: number;
};

let scriptPromise: Promise<void> | null = null;

function loadRecaptchaScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.grecaptcha?.render) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://www.google.com/recaptcha/api.js"]'
    );
    if (existing) {
      const check = window.setInterval(() => {
        if (window.grecaptcha?.render) {
          window.clearInterval(check);
          resolve();
        }
      }, 100);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.grecaptcha?.ready) {
        window.grecaptcha.ready(() => resolve());
      } else {
        resolve();
      }
    };
    script.onerror = () => reject(new Error("Gagal memuat skrip reCAPTCHA"));
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export default function RecaptchaWidget({
  onTokenChange,
  resetSignal = 0,
}: RecaptchaWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  const callbackRef = useRef(onTokenChange);
  const [siteKey, setSiteKey] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    callbackRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/public/config")
      .then((res) => res.json())
      .then((data) => {
        if (!mounted) return;
        if (data?.recaptchaEnabled && data?.recaptchaSiteKey) {
          setSiteKey(data.recaptchaSiteKey);
          setEnabled(true);
        }
      })
      .catch(() => null);
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled || !siteKey || !containerRef.current) return;
    let active = true;

    void loadRecaptchaScript()
      .then(() => {
        if (!active || !containerRef.current || !window.grecaptcha?.render) return;
        if (widgetIdRef.current !== null) return;
        containerRef.current.innerHTML = "";
        widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
          sitekey: siteKey,
          callback: (token: string) => callbackRef.current(token),
          "expired-callback": () => callbackRef.current(""),
          "error-callback": () => callbackRef.current(""),
        });
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [enabled, siteKey]);

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current !== null && window.grecaptcha?.reset) {
      window.grecaptcha.reset(widgetIdRef.current);
      callbackRef.current("");
    }
  }, [resetSignal]);

  if (!enabled || !siteKey) {
    return null;
  }

  return (
    <div className="py-1">
      <div ref={containerRef} />
    </div>
  );
}
