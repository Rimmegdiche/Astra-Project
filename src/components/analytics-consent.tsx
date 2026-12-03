"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

const key = "astra-analytics-consent";
const eventName = "astra-analytics-consent-change";
const savedChoice = () => {
  try { return localStorage.getItem(key); } catch { return null; }
};

function subscribe(listener: () => void) {
  window.addEventListener(eventName, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener("storage", listener);
  };
}

type GoogleWindow = Window & { dataLayer?: unknown[] };

export function AnalyticsConsent({ measurementId }: { measurementId: string }) {
  const choice = useSyncExternalStore(subscribe, savedChoice, () => "pending");
  const path = usePathname();
  const publicContent = path === "/" || path === "/shop" || path === "/studio" || /^\/shop\/[a-z0-9-]+$/.test(path);

  useEffect(() => {
    if (choice !== "yes" || !publicContent) return;
    const browser = window as GoogleWindow;
    const disableKey = `ga-disable-${measurementId}` as const;
    const send = function (...args: unknown[]) { (browser.dataLayer ??= []).push(args); };
    Reflect.set(browser, disableKey, false);
    if (!document.getElementById("astra-ga4")) {
      send("consent", "default", {
        analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
      });
      send("js", new Date());
      send("config", measurementId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
      const script = document.createElement("script");
      script.id = "astra-ga4";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.appendChild(script);
    }
    send("event", "page_view", { page_location: new URL(path, location.origin).href, page_referrer: "" });
    return () => { Reflect.set(browser, disableKey, true); };
  }, [choice, measurementId, path, publicContent]);

  function choose(value: "yes" | "no") {
    try { localStorage.setItem(key, value); } catch { return; }
    if (value === "no") {
      Reflect.set(window, `ga-disable-${measurementId}`, true);
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.split("=")[0].trim();
        if (name === "_ga" || name === `_ga_${measurementId.slice(2)}`) {
          document.cookie = `${name}=; Max-Age=0; Path=/`;
          document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${location.hostname}`;
        }
      }
    }
    window.dispatchEvent(new Event(eventName));
  }

  if (choice === "pending") return null;
  return <footer className="studio actions" aria-label="Mesure d’audience">
    {choice === null ? <>
      <span>Autorisez-vous Google Analytics à mesurer l’audience de la boutique ?</span>
      <button className="reset" onClick={() => choose("yes")}>Accepter la mesure</button>
      <button className="reset" onClick={() => choose("no")}>Refuser la mesure</button>
    </> : <button className="reset" onClick={() => choose(choice === "yes" ? "no" : "yes")}>
      {choice === "yes" ? "Retirer le consentement à la mesure" : "Autoriser la mesure d’audience"}
    </button>}
  </footer>;
}
