"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, Menu, SunMedium, Umbrella, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Mappa & Prenota", href: "#prenota" },
  { label: "Servizi", href: "#servizi" },
  { label: "Listino", href: "#listino" },
  { label: "Recensioni", href: "#recensioni" },
  { label: "Dove Siamo", href: "#contatti" },
];

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-sand-border bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand Logo matching newdariopadovani.com cursive identity */}
          <a
            href="#"
            className="min-h-[44px] inline-flex items-center gap-2.5 group"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-adriatic text-white shadow-xs transition-transform group-hover:scale-105">
              <SunMedium className="h-5 w-5 text-terracotta" />
            </span>
            <div className="leading-none">
              <span className="block font-cursive text-2xl sm:text-3xl font-bold tracking-tight text-adriatic-light">
                New Dario Padovani
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#666666] mt-0.5">
                Montesilvano • Dal 1972
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigazione principale"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="min-h-[44px] inline-flex items-center px-3.5 text-sm font-semibold text-adriatic hover:text-adriatic-light rounded-xl hover:bg-sand transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              href="/admin"
              title="Area Riservata Gestionale"
              aria-label="Accesso Area Riservata Admin"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-adriatic/20 bg-sand px-3.5 text-xs font-semibold text-adriatic hover:border-adriatic transition-colors"
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Gestionale</span>
            </Link>

            <a
              href="#prenota"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-terracotta px-5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wide text-adriatic shadow-xs hover:bg-terracotta-hover transition-colors"
            >
              <Umbrella className="h-4 w-4" />
              <span>Prenota il tuo ombrellone</span>
            </a>
          </div>

          {/* Mobile Menu Trigger (44x44px minimum) */}
          <div className="flex items-center gap-2 sm:hidden">
            <Link
              href="/admin"
              aria-label="Accesso Area Riservata Admin"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-sand-border bg-sand text-adriatic"
            >
              <Lock className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Apri menu di navigazione"
              aria-expanded={mobileOpen}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-adriatic bg-white px-3.5 text-xs font-bold text-adriatic"
            >
              <Menu className="h-4 w-4" />
              <span>Altro</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Ergonomic Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-adriatic-dark/45 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "100%" }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-[85%] max-w-sm flex-col justify-between bg-white p-6 shadow-coastal-lg border-l border-sand-border"
            >
              <div>
                <div className="flex items-center justify-between border-b border-sand-border pb-4">
                  <div>
                    <span className="font-cursive text-3xl font-bold text-adriatic-light block leading-none">
                      New Dario Padovani
                    </span>
                    <span className="text-xs text-[#666666]">
                      Il tuo stabilimento. La tua estate.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Chiudi menu"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-sand-border bg-sand text-adriatic"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="mt-5 flex flex-col gap-1.5">
                  {NAV_ITEMS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="min-h-[48px] flex items-center rounded-xl px-4 text-sm font-bold uppercase tracking-wide text-adriatic hover:bg-sand hover:text-adriatic-light transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="space-y-3 border-t border-sand-border pt-4">
                <a
                  href="#prenota"
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-5 py-3 text-sm font-bold uppercase tracking-wide text-adriatic shadow-xs"
                >
                  <Umbrella className="h-4 w-4" />
                  Prenota ora
                </a>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-full border border-sand-border bg-sand px-4 py-2.5 text-xs font-semibold text-adriatic"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Accesso Gestionale (/admin)
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
