import { Header } from "@/components/header";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Suspense } from "react";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { JsonLd } from "@/components/json-ld";
import { absolute, brand, noIndex, siteUrl } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: "Astra Studio — Atelier de personnalisation", template: "%s | Astra Studio" },
  robots: noIndex,
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const analyticsId = process.env.GA4_MEASUREMENT_ID;
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><Header />{children}
        {analyticsId && /^G-[A-Z0-9]+$/.test(analyticsId) &&
          <Suspense fallback={null}><AnalyticsConsent measurementId={analyticsId} /></Suspense>}
        <JsonLd data={{ "@graph": [
          { "@type": "Organization", "@id": absolute("/#organization"), name: brand, url: absolute("/") },
          { "@type": "WebSite", "@id": absolute("/#website"), name: brand, url: absolute("/"), inLanguage: "fr-TN",
            publisher: { "@id": absolute("/#organization") } },
        ] }} />
      </body>
    </html>
  );
}
