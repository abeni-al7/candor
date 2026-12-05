"use client";

import { useEffect } from "react";

/** Installs the service worker that caches the app shell, so Candor opens as an installed app offline. */
export default function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
