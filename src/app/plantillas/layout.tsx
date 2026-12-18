import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { Analytics, GtmNoScript, MetaPixelNoScript } from "@/components/analytics/Analytics";
import { siteConfig } from "@/lib/site-config";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "Plantillas de sitio web por rubro | Adrian Caballero Studio",
  description:
    "Explora plantillas de sitio web por rubro, en versión Básica o Profesional, y velas en vivo en tu celular o computadora.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/plantillas" },
  // Evita que el link se abra con el ícono/estilo de PWA al compartirlo (ej. por WhatsApp).
  manifest: null,
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default function PlantillasLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <Analytics />
      </head>
      <body className="min-h-full bg-white text-black">
        <GtmNoScript />
        <MetaPixelNoScript />
        {children}
      </body>
    </html>
  );
}
