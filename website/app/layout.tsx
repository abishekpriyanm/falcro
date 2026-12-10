import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import SmoothScroll from "@/components/smooth-scroll";
import "./globals.css";

// Manrope for headings (calm and wide, light at display sizes) and Geist for text (crisp at small sizes).
// Both are variable fonts kept in the repo, so they load with no call to Google at build or dev time. SIL OFL 1.1.
const display = localFont({ src: "./fonts/manrope.woff2", variable: "--nf-display", weight: "200 800", display: "swap" });
const text = localFont({ src: "./fonts/geist.woff2", variable: "--nf-text", weight: "100 900", display: "swap" });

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
    title: "Falcro Groups: the digital tools your business runs on",
    description: "Websites, apps, business software, branding, AI automation and SEO optimization, from Chennai.",
    images: ["/share.jpg"],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f5f0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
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
        <SmoothScroll />
        {children}
        <Toaster
          position="bottom-center"
          offset={88}
          toastOptions={{
            classNames: {
              toast: "!rounded-[14px] !border !border-line !bg-raised !text-ink !shadow-lift !font-sans",
              description: "!text-ink-soft",
            },
          }}
        />
      </body>
    </html>
  );
}
