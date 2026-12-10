import type { Metadata } from "next";
import { Jost, DM_Sans } from "next/font/google";
import "./globals.css";

const display = Jost({ subsets: ["latin"], variable: "--font-display", weight: ["300", "400", "500", "600"] });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Falcro Groups | Speed of a Falcon. Vision of a Crow.",
  description:
    "Falcro Groups builds websites, apps, admin panels, ERP systems and smart products like GrainPulse AI. Speed meets intelligence.",
  icons: { icon: "/icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
