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
  { label: "Contatti", href: "#contatti" },
];

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-sand-border bg-sand/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <a
            href="#"
            className="min-h-[44px] inline-flex items-center gap-2.5 group"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-adriatic text-white shadow-xs transition-transform group-hover:scale-105">
              <SunMedium className="h-5 w-5 text-terracotta" />
            </span>
            <div className="leading-tight">
              <span className="block font-serif text-lg sm:text-xl font-semibold tracking-tight text-adriatic">
                Dario Padovani
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Stabilimento Balneare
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
                className="min-h-[44px] inline-flex items-center px-3.5 text-sm font-medium text-slate-700 hover:text-adriatic rounded-xl hover:bg-sand-warm transition-colors"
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
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-sand-border bg-white px-3 text-xs font-medium text-slate-600 hover:border-adriatic hover:text-adriatic transition-colors"
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Gestionale</span>
            </Link>

            <a
              href="#prenota"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-terracotta px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-terracotta-hover transition-colors"
            >
              <Umbrella className="h-4 w-4" />
              <span>Prenota Ombrellone</span>
            </a>
          </div>

          {/* Mobile Menu Trigger (44x44px minimum) */}
          <div className="flex items-center gap-2 sm:hidden">
            <Link
              href="/admin"
              aria-label="Accesso Area Riservata Admin"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-white text-slate-600"
            >
              <Lock className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Apri menu di navigazione"
              aria-expanded={mobileOpen}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-white text-adriatic"
            >
              <Menu className="h-5 w-5" />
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
              className="ml-auto flex h-full w-[85%] max-w-sm flex-col justify-between bg-sand p-6 shadow-coastal-lg border-l border-sand-border"
            >
              <div>
                <div className="flex items-center justify-between border-b border-sand-border pb-4">
                  <div>
                    <span className="font-serif text-xl font-semibold text-adriatic block">
                      Dario Padovani
                    </span>
                    <span className="text-xs text-slate-500">
                      Beach Club &amp; Ospitalità
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Chiudi menu"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-white text-adriatic"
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
                      className="min-h-[48px] flex items-center rounded-xl px-4 text-base font-medium text-adriatic hover:bg-white transition-colors"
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
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-terracotta px-5 py-3 text-sm font-semibold text-white shadow-xs"
                >
                  <Umbrella className="h-4 w-4" />
                  Prenota Ombrellone
                </a>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-sand-border bg-white px-4 py-2.5 text-xs font-semibold text-slate-600"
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
