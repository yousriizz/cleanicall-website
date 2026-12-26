import { CleanReveal, CleanRevealInit } from "@/components/layout/CleanReveal";
import { RouteMotion } from "@/components/layout/RouteMotion";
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

export const metadata: Metadata = {
  title: "Cleanic’All — Nettoyage canapé, matelas et tapis en Île-de-France",
  description: "Nettoyage professionnel à domicile de canapés, matelas, tapis et fin de chantier en Île-de-France. Demandez votre devis à Cleanic’All.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${manrope.variable} h-full antialiased`}>
      <head><CleanRevealInit /></head>
      <body className="min-h-full flex flex-col"><CleanReveal />{children}<RouteMotion /><FloatingWhatsApp /><AnimatedCursor /></body>
    </html>
  );
}
