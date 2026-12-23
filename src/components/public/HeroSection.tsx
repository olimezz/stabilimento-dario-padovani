"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  Sparkles,
  Umbrella,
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
    <section className="relative overflow-hidden bg-sand pt-10 pb-20 sm:pt-14 sm:pb-24">
      {/* Soft seaside radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#0077B6]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -left-16 h-64 w-64 rounded-full bg-[#FCA311]/15 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-adriatic-light/20 bg-white px-4 py-1.5 text-xs sm:text-sm font-bold text-adriatic-light shadow-xs">
            <Waves className="h-4 w-4 text-adriatic-light" />
            <span>Sorridi. Sei al mare</span>
          </div>

          <h1
            style={{ fontSize: "clamp(2.2rem, 5vw, 3.85rem)" }}
            className="mt-5 font-serif font-extrabold leading-[1.08] tracking-tight text-adriatic"
          >
            Il tuo stabilimento.
            <span
              style={{ fontSize: "clamp(2.8rem, 6.2vw, 4.7rem)" }}
              className="block font-cursive font-bold text-terracotta leading-[1.02] mt-1"
            >
              La tua estate.
            </span>
          </h1>

          <p className="mt-4 mx-auto max-w-2xl text-base sm:text-lg text-[#666666] leading-relaxed">
            Relax, divertimento e sicurezza per tutta la famiglia.{" "}
            <strong className="font-semibold text-adriatic">
              Al resto pensiamo noi!
            </strong>{" "}
            Scegli il tuo ombrellone direttamente sulla mappa dello{" "}
            <strong className="font-semibold text-adriatic">
              Stabilimento Balneare Dario Padovani
            </strong>{" "}
            a Montesilvano, anche con{" "}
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
          className="mt-8 rounded-[30px] border border-sand-border bg-white p-4 sm:p-6 shadow-coastal"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <label
                htmlFor="hero-checkin"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-adriatic-light mb-1.5"
              >
                <CalendarDays className="h-3.5 w-3.5 text-adriatic-light" />
                Check-in (1° giorno)
              </label>
              <input
                id="hero-checkin"
                type="date"
                value={startDate}
                onChange={(e) => onChangeStartDate(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border border-sand-border bg-sand px-3.5 text-sm font-semibold text-adriatic focus:border-adriatic-light focus:bg-white focus:outline-none"
                required
              />
            </div>

            <div className="lg:col-span-4">
              <label
                htmlFor="hero-checkout"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-adriatic-light mb-1.5"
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
                className="min-h-[48px] w-full rounded-2xl border border-sand-border bg-sand px-3.5 text-sm font-semibold text-adriatic focus:border-adriatic-light focus:bg-white focus:outline-none"
                required
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="hero-guests"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-adriatic-light mb-1.5"
              >
                <Users className="h-3.5 w-3.5 text-adriatic-light" />
                Ospiti
              </label>
              <select
                id="hero-guests"
                value={guests}
                onChange={(e) => onChangeGuests(Number(e.target.value))}
                className="min-h-[48px] w-full rounded-2xl border border-sand-border bg-sand px-3 text-sm font-semibold text-adriatic focus:border-adriatic-light focus:bg-white focus:outline-none"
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
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-5 py-3 text-sm font-bold uppercase tracking-wide text-adriatic shadow-xs hover:bg-terracotta-hover transition-colors"
              >
                <Umbrella className="h-4 w-4 shrink-0" />
                <span>Prenota Ora</span>
              </button>
            </div>
          </div>

          {/* Quick Scenario Pills (44px touch targets) */}
          <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2 border-t border-sand-border pt-3.5">
            <span className="text-xs font-semibold text-[#666666] mr-1">
              Scelta rapida date:
            </span>
            <button
              type="button"
              onClick={() => onApplyPreset("NEXT_DAYS")}
              className="min-h-[44px] rounded-full border border-sand-border bg-sand px-4 text-xs font-semibold text-adriatic hover:border-adriatic-light hover:bg-white transition-colors"
            >
              Prossimi 4 giorni
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset("WEEKEND")}
              className="min-h-[44px] rounded-full border border-sand-border bg-sand px-4 text-xs font-semibold text-adriatic hover:border-adriatic-light hover:bg-white transition-colors"
            >
              Prossimo Weekend (+20%)
            </button>
            <button
              type="button"
              onClick={() => onApplyPreset("AUGUST_SPLIT")}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-terracotta bg-terracotta-soft px-4 text-xs font-bold text-adriatic hover:bg-terracotta/25 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-umbrella-smart" />
              <span>10–17 Agosto (Prova Ricerca Smart Split-Stay)</span>
            </button>
          </div>
        </motion.form>

        {/* Trust Micro-bar */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#666666]">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-umbrella-free" />
            Viale Aldo Moro 135, Montesilvano (PE)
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

      {/* Signature Bottom Wave from newdariopadovani.com */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-px leading-none"
      >
        <svg
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          className="w-full h-10 sm:h-14"
        >
          <path
            d="M0,45 C320,90 420,0 720,45 C1020,90 1120,0 1440,45 L1440,90 L0,90 Z"
            fill="#F8FBFF"
          />
        </svg>
      </div>
    </section>
  );
}
