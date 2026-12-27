import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { env } from "@/env/server";
import { MOTION_SCRIPT } from "@/print/motion-script";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  // Matched fallbacks for both widths are in globals.css.
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  title: { default: "Aris Artates, software developer", template: "%s | Aris Artates" },
  description:
    "Aris Artates is a software developer who builds full-stack web applications and internal business tools.",
  robots: env.APP_ENV === "production" ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#dde0da" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below sets an attribute React doesn't know about.
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
