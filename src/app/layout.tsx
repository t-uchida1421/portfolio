import type { Metadata, Viewport } from "next";
import { Zen_Kaku_Gothic_New } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { MenuButton } from "@/components/MenuButton";
import { site } from "@/lib/site";
import "./globals.css";

// Display face only (headings, big numbers). Self-hosted at build time, so no
// request goes to Google from the visitor's browser.
const display = Zen_Kaku_Gothic_New({
  weight: ["700", "900"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-zen-kaku",
});

// Per-page title, description, canonical and Open Graph come from
// pageMetadata() in each page. Nothing page-specific is set here, so a page
// that forgets its metadata fails the build check instead of silently
// inheriting the top page's canonical.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3f3f5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={display.variable}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-bg focus:px-3 focus:py-2"
        >
          本文へ移動
        </a>
        <MenuButton />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
