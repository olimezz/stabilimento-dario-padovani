/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, Menu, MessageCircle, Umbrella, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Mappa & Prenota", href: "#prenota" },
  { label: "Il Lido", href: "#servizi" },
  { label: "Listino", href: "#listino" },
  { label: "Recensioni", href: "#recensioni" },
  { label: "FAQ", href: "#faq" },
  { label: "Dove Siamo", href: "#contatti" },
];

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-2.5 pb-2 sm:px-6 lg:px-8 pointer-events-none">
        <div className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/80 bg-white/92 backdrop-blur-xl px-3.5 py-2 sm:px-5 shadow-[0_12px_34px_-10px_rgba(10,79,150,0.18)]">
          {/* Official Brand Logo + Cursive Identity */}
          <a
            href="#"
            className="min-h-[44px] inline-flex items-center gap-2.5 sm:gap-3 group"
          >
            <img
              src="/images/logo.png"
              alt="Logo Stabilimento Balneare Dario Padovani"
              width={46}
              height={46}
              className="h-11 w-11 rounded-full object-cover ring-2 ring-adriatic-light/25 shadow-xs transition-transform duration-200 group-hover:scale-105 bg-white"
            />
            <div className="leading-none">
              <span className="block font-cursive text-2xl sm:text-[28px] font-bold tracking-tight text-adriatic-light">
                New Dario Padovani
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-adriatic/70 mt-0.5">
                Montesilvano • Dal 1972
              </span>
            </div>
          </a>

          {/* Desktop Navigation Pills */}
          <nav
            aria-label="Navigazione principale"
            className="hidden xl:flex items-center gap-0.5 rounded-full bg-sand/90 p-1 border border-sand-border/80"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="min-h-[38px] inline-flex items-center px-3.5 text-xs font-bold tracking-wide text-adriatic hover:text-adriatic-light rounded-full hover:bg-white hover:shadow-2xs transition-all"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop Quick Actions */}
          <div className="hidden sm:flex items-center gap-2">
            <a
              href="https://wa.me/393757407689"
              target="_blank"
              rel="noopener noreferrer"
              title="Scrivici su WhatsApp"
              aria-label="Contatto rapido WhatsApp"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-[#25D366]/35 bg-[#25D366]/10 text-[#1DA851] hover:bg-[#25D366] hover:text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
            </a>

            <Link
              href="/admin"
              title="Area Riservata Gestionale"
              aria-label="Accesso Area Riservata Admin"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-sand-border bg-sand px-3.5 text-xs font-semibold text-adriatic hover:border-adriatic hover:bg-white transition-colors"
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Admin</span>
            </Link>

            <a
              href="#prenota"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-terracotta px-5 py-2.5 text-xs sm:text-sm font-extrabold uppercase tracking-wide text-adriatic shadow-[0_6px_18px_-4px_rgba(252,163,17,0.55)] hover:bg-terracotta-hover hover:-translate-y-0.5 transition-all"
            >
              <Umbrella className="h-4 w-4" />
              <span>Prenota Ora</span>
            </a>
          </div>

          {/* Mobile Menu Trigger (44x44px minimum) */}
          <div className="flex items-center gap-1.5 sm:hidden">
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
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full bg-adriatic px-3.5 text-xs font-bold text-white shadow-xs"
            >
              <Menu className="h-4 w-4" />
              <span>Menu</span>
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
            className="fixed inset-0 z-50 bg-adriatic-dark/55 backdrop-blur-xs xl:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "100%" }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-[86%] max-w-sm flex-col justify-between bg-white p-6 shadow-coastal-lg border-l border-sand-border"
            >
              <div>
                <div className="flex items-center justify-between border-b border-sand-border pb-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/images/logo.png"
                      alt="Logo Dario Padovani"
                      className="h-11 w-11 rounded-full object-cover border border-sand-border"
                    />
                    <div>
                      <span className="font-cursive text-2xl font-bold text-adriatic-light block leading-none">
                        New Dario Padovani
                      </span>
                      <span className="text-[11px] text-[#666666]">
                        Sorridi. Sei al mare
                      </span>
                    </div>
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
                      className="min-h-[48px] flex items-center justify-between rounded-2xl px-4 text-sm font-bold uppercase tracking-wide text-adriatic hover:bg-sand hover:text-adriatic-light transition-colors"
                    >
                      <span>{item.label}</span>
                      <span className="text-adriatic-light/60">→</span>
                    </a>
                  ))}
                </nav>
              </div>

              <div className="space-y-2.5 border-t border-sand-border pt-4">
                <a
                  href="#prenota"
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-adriatic shadow-xs"
                >
                  <Umbrella className="h-4 w-4" />
                  Prenota il tuo ombrellone
                </a>
                <a
                  href="https://wa.me/393757407689"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[46px] w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-4 py-2.5 text-xs font-bold text-emerald-800"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                  WhatsApp +39 375 740 7689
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
