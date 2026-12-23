"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  Compass,
  Sparkles,
  Users,
  Waves,
} from "lucide-react";

interface HeroSectionProps {
  startDate: string;
  endDate: string;
  guests: number;
  onChangeStartDate: (val: string) => void;
  onChangeEndDate: (val: string) => void;
  onChangeGuests: (val: number) => void;
  onSubmitSearch: () => void;
  onApplyPreset: (preset: "NEXT_DAYS" | "WEEKEND" | "AUGUST_SPLIT") => void;
}

export function HeroSection({
  startDate,
  endDate,
  guests,
  onChangeStartDate,
  onChangeEndDate,
  onChangeGuests,
  onSubmitSearch,
  onApplyPreset,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-sand-border bg-gradient-to-b from-white via-sand to-sand pt-8 pb-12 sm:pt-14 sm:pb-16">
      {/* Subtle decorative coastal glow (GPU safe static backdrop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-80 w-80 rounded-full bg-adriatic-soft/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-20 h-64 w-64 rounded-full bg-terracotta-soft/70 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-sand-border bg-white px-3.5 py-1.5 text-xs font-semibold text-adriatic shadow-2xs">
            <Waves className="h-3.5 w-3.5 text-terracotta" />
            <span>Coastal Beach Club • Prenotazione Diretta Senza Commissioni</span>
          </div>

          <h1
            style={{ fontSize: "clamp(2.1rem, 4.6vw, 3.85rem)" }}
            className="mt-4 font-serif font-semibold leading-[1.1] tracking-tight text-adriatic"
          >
            Il tuo posto in prima fila sull&apos;Adriatico, scelto sulla mappa.
          </h1>

          <p className="mt-4 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
            Scegli l&apos;ombrellone esatto tra le 60 postazioni dello{" "}
            <strong className="font-semibold text-adriatic">
              Stabilimento Balneare Dario Padovani
            </strong>
            , visualizza il prezzo reale al centesimo e trova copertura anche
            nelle settimane più richieste grazie alla{" "}
            <span className="font-semibold text-umbrella-smart">
              Ricerca Smart Split-Stay
            </span>
            .
          </p>
        </motion.div>

        {/* Immediate Search Bar */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch();
          }}
          className="mt-8 rounded-2xl border border-sand-border bg-white p-4 sm:p-5 shadow-coastal"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <label
                htmlFor="hero-checkin"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
              >
                <CalendarDays className="h-3.5 w-3.5 text-adriatic" />
                Check-in (1° giorno)
              </label>
              <input
                id="hero-checkin"
                type="date"
                value={startDate}
                onChange={(e) => onChangeStartDate(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm font-semibold text-adriatic focus:border-adriatic focus:bg-white focus:outline-none"
                required
              />
            </div>

            <div className="lg:col-span-4">
              <label
                htmlFor="hero-checkout"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
              >
                <CalendarDays className="h-3.5 w-3.5 text-terracotta" />
                Check-out (Ultimo giorno)
              </label>
              <input
                id="hero-checkout"
                type="date"
                min={startDate}
                value={endDate}
                onChange={(e) => onChangeEndDate(e.target.value)}
                className="min-h-[48px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm font-semibold text-adriatic focus:border-adriatic focus:bg-white focus:outline-none"
                required
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="hero-guests"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
              >
                <Users className="h-3.5 w-3.5 text-adriatic" />
                Ospiti
              </label>
              <select
                id="hero-guests"
                value={guests}
                onChange={(e) => onChangeGuests(Number(e.target.value))}
                className="min-h-[48px] w-full rounded-xl border border-sand-border bg-sand px-3 text-sm font-semibold text-adriatic focus:border-adriatic focus:bg-white focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Persona" : "Persone"}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <button
                type="submit"
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-terracotta px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-terracotta-hover transition-colors"
              >
                <Compass className="h-4 w-4 shrink-0" />
                <span>Vedi Mappa</span>
              </button>
            </div>
          </div>

          {/* Quick Scenario Pills (44px touch targets) */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-sand-border pt-3.5">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              Scelta rapida date:
            </span>
            <button
              type="button"
              onClick={() => onApplyPreset("NEXT_DAYS")}
              className="min-h-[44px] rounded-xl border border-sand-border bg-sand px-3.5 text-xs font-semibold text-adriatic hover:border-adriatic hover:bg-white transition-colors"
            >
              Prossimi 4 giorni
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset("WEEKEND")}
              className="min-h-[44px] rounded-xl border border-sand-border bg-sand px-3.5 text-xs font-semibold text-adriatic hover:border-adriatic hover:bg-white transition-colors"
            >
              Prossimo Weekend (+20%)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset("AUGUST_SPLIT")}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-umbrella-smart/40 bg-amber-50 px-3.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-umbrella-smart" />
              <span>10–17 Agosto (Prova Ricerca Smart Split-Stay)</span>
            </button>
          </div>
        </motion.form>

        {/* Trust Micro-bar */}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-umbrella-free" />
            Conferma immediata postazione numerata
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-umbrella-free" />
            Sconto automatico -10% da 7 gg • -15% da 14 gg
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-umbrella-smart" />
            Algoritmo Split-Stay anti-tutto esaurito
          </span>
        </div>
      </div>
    </section>
  );
}
