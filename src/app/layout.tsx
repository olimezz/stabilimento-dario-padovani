import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

export const metadata: Metadata = {
  title: "Stabilimento Balneare Dario Padovani | Prenotazione Ombrelloni & Beach Club",
  description:
    "Prenota online il tuo ombrellone allo Stabilimento Balneare Dario Padovani. Mappa interattiva in tempo reale, calcolo trasparente e Ricerca Smart Split-Stay.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF8F5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-sand font-sans text-slate-800 antialiased selection:bg-adriatic selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
