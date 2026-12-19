import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import MobileBar from "@/components/mobile-bar";
import ScrollProgress from "@/components/scroll-progress";
import SmoothScroll from "@/components/smooth-scroll";
import { INTRO_SCRIPT } from "@/lib/intro";
import { company, siteUrl } from "@/lib/content";
import { HOME_TWITTER, LAYOUT_OPEN_GRAPH, SEO_KEYWORDS, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/seo";
import "./globals.css";

// Plus Jakarta Sans for headings (bold, geometric), Inter for text, JetBrains Mono for small labels.
// All three are variable fonts kept in the repo (from Fontsource, latin), so nothing is fetched from Google. SIL OFL 1.1.
const display = localFont({ src: "./fonts/plus-jakarta-sans.woff2", variable: "--nf-display", weight: "200 800", display: "swap" });
const text = localFont({ src: "./fonts/inter.woff2", variable: "--nf-text", weight: "100 900", display: "swap" });
const mono = localFont({ src: "./fonts/jetbrains-mono.woff2", preload: false, variable: "--nf-mono", weight: "100 800", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: SITE_TITLE,
    template: `%s | ${company.name}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: company.name,
  authors: [{ name: company.name, url: siteUrl }],
  creator: company.name,
  publisher: company.name,
  category: "technology",
  keywords: SEO_KEYWORDS,
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: LAYOUT_OPEN_GRAPH,
  twitter: HOME_TWITTER,
  other: {
    "geo.region": "IN-TN",
    "geo.placename": `${company.city}, ${company.country}`,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f1e6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* The opening plays once per tab: later loads go straight to the page. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        {/* With scripts off, scroll reveals would stay at their start state: show everything at once. */}
        <noscript>
          <style>{`[data-reveal],[data-reveal] *{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <ScrollProgress />
        <SmoothScroll />
        {children}
        <MobileBar />
        <Toaster
          position="bottom-center"
          offset={88}
          mobileOffset={{ bottom: 96, left: 16, right: 16 }}
          toastOptions={{
            classNames: {
              toast: "!rounded-card !border !border-line !bg-raised !text-ink !shadow-lift !font-sans",
              description: "!text-ink-soft",
            },
          }}
        />
      </body>
    </html>
  );
}
