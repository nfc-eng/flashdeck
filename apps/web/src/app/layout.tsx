import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Archivo, IBM_Plex_Mono } from "next/font/google";

import { appOrigin } from "@/server/config";

import { themeDarkPaper, themePaper } from "./manifest";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(appOrigin()),
  title: "Flashdeck",
  description: "Make a collection, share the link, review it on a schedule.",
  appleWebApp: { capable: true, title: "Flashdeck", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: themePaper },
    { media: "(prefers-color-scheme: dark)", color: themeDarkPaper },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${plexMono.variable}`}>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-paper focus:p-4 focus:text-base"
        >
          Skip to content
        </a>
        <div id="content" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  );
}
