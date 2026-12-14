import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import MobileBar from "@/components/mobile-bar";
import ScrollProgress from "@/components/scroll-progress";
import SmoothScroll from "@/components/smooth-scroll";
import "./globals.css";

// Plus Jakarta Sans for headings (bold, geometric), Inter for text, JetBrains Mono for small labels.
// All three are variable fonts kept in the repo (from Fontsource, latin), so nothing is fetched from Google. SIL OFL 1.1.
const display = localFont({ src: "./fonts/plus-jakarta-sans.woff2", variable: "--nf-display", weight: "200 800", display: "swap" });
const text = localFont({ src: "./fonts/inter.woff2", variable: "--nf-text", weight: "100 900", display: "swap" });
const mono = localFont({ src: "./fonts/jetbrains-mono.woff2", variable: "--nf-mono", weight: "100 800", display: "swap" });

const title = "Falcro Groups: websites, apps and AI for businesses in Chennai";
const description =
  "Falcro Groups builds websites, apps, business software, branding, AI tools and SEO optimization for shops, startups and growing companies across India. Every project starts with a free quote.";

export const metadata: Metadata = {
  title,
  description,
  icons: { icon: "/icon.png" },
  // CLIENT: add metadataBase and alternates.canonical once the domain is live.
  openGraph: {
    type: "website",
    title: "Falcro Groups: your business deserves better digital experiences",
    description: "Websites, apps, business software, AI, branding and SEO optimization, from Chennai.",
    images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "Falcro Groups. Your business deserves better digital experiences." }],
  },
  twitter: { card: "summary_large_image" },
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
        {/* The intro plays once per tab: later loads get the short version. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("falcro-intro"))document.documentElement.classList.add("intro-seen");else sessionStorage.setItem("falcro-intro","1")}catch(e){}`,
          }}
        />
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
