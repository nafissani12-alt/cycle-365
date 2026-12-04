"use client";

import { useEffect } from "react";

/**
 * Registers the PWA service worker in production only.
 * Renders nothing — no banners, no install prompts.
 */
export default function PWARegister() {
  useEffect(() => {
    if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Service worker is a progressive enhancement; ignore failures.
      });
    }
  }, []);

  return null;
}
