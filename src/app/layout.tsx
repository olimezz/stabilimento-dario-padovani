import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

export const metadata: Metadata = {
  title: "Dario Padovani | Il tuo stabilimento. La tua estate.",
  description:
    "Stabilimento Balneare Dario Padovani a Montesilvano. Relax, divertimento e sicurezza per tutta la famiglia. Prenota il tuo ombrellone online sulla mappa interattiva.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A4F96",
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
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-sand font-sans text-[#333333] antialiased selection:bg-adriatic selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
