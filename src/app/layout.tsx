import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  IBM_Plex_Sans_Condensed,
} from "next/font/google";

import "./globals.css";
import { SITE_URL } from "@/lib/site";

const plexSans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const plexCondensed = IBM_Plex_Sans_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});
const plexMono = IBM_Plex_Mono({
  variable: "--font-data",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: {
    default: "CV. Srity Mitra Konstruksi | Batching Plant Contractor & Supplier",
    template: "%s | MIKON",
  },
  description:
    "Fabrikasi, instalasi, dan commissioning batching plant, stone crusher, silo, serta otomasi industri konstruksi di seluruh Indonesia.",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/mikon-logo.png",
  },
  openGraph: {
    title: "CV. Srity Mitra Konstruksi — MIKON",
    description: "Batching Plant Contractor & Supplier berbasis di Mojokerto, Indonesia.",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${plexSans.variable} ${plexCondensed.variable} ${plexMono.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
