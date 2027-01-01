import { ThemeInit } from "@/components/layout/ThemeInit";
import { CleanReveal, CleanRevealInit } from "@/components/layout/CleanReveal";
import { RouteMotion } from "@/components/layout/RouteMotion";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { Footer } from "@/components/layout/footer/Footer";
import { AnimatedCursor } from "@/components/ui/AnimatedCursor";
import { FloatingWhatsApp } from "@/components/quote/FloatingWhatsApp";
import "@/components/quote/quote.css";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const manrope = localFont({
  src: "./fonts/Manrope-latin-variable.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-manrope",
  fallback: ["Arial", "Helvetica", "sans-serif"],
});

const shareTitle = 'Cleanic’All | Nettoyage de textiles et de chantier';
const shareDescription = 'Canapés, matelas, tapis et nettoyage de chantier en Île-de-France. Demandez votre devis à Cleanic’All.';

export const metadata: Metadata = {
  metadataBase: new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'cleanicall-website.vercel.app'}`),
  openGraph: { type: 'website', locale: 'fr_FR', siteName: 'Cleanic’All', title: shareTitle, description: shareDescription },
  twitter: { card: 'summary_large_image', title: shareTitle, description: shareDescription, images: ['/opengraph-image.jpg'] },
  title: "Cleanic’All — Nettoyage canapé, matelas et tapis en Île-de-France",
  description: "Nettoyage professionnel à domicile de canapés, matelas, tapis et de chantier en Île-de-France. Demandez votre devis à Cleanic’All.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${manrope.variable} h-full antialiased`}>
      <head><ThemeInit /><CleanRevealInit /></head>
      <body id="site-top" className="min-h-full flex flex-col"><CleanReveal />{children}<RouteMotion /><SiteChrome><Footer /><FloatingWhatsApp /></SiteChrome><AnimatedCursor /></body>
    </html>
  );
}
