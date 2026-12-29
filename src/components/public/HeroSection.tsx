/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  MapPin,
  Sparkles,
  Star,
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
    <section className="relative -mt-20 pt-24 pb-10 sm:pt-28 sm:pb-14">
      {/* Main Panoramic Coastal Hero Canvas */}
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[34px] sm:rounded-[44px] bg-adriatic shadow-[0_26px_70px_-18px_rgba(10,79,150,0.42)]">
          {/* Sun-drenched Official Beach Background Image */}
          <img
            src="/images/hero-beach.png"
            alt="Spiaggia attrezzata Stabilimento Balneare Dario Padovani a Montesilvano"
            fetchPriority="high"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center scale-[1.02]"
          />

          {/* Editorial Multi-Stop Gradient Veil for Crisp Typography Contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(102deg, rgba(6, 39, 78, 0.93) 0%, rgba(10, 79, 150, 0.84) 48%, rgba(0, 119, 182, 0.42) 80%, rgba(6, 39, 78, 0.35) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#06274E]/80 to-transparent"
          />

          {/* Split Editorial Content */}
          <div className="relative z-10 grid grid-cols-1 gap-8 px-5 pt-10 pb-16 sm:px-10 sm:pt-14 sm:pb-24 lg:grid-cols-12 lg:items-center lg:px-14">
            {/* Left 7 Cols: Headline & Value Proposition */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 text-white"
            >
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/25 bg-white/15 backdrop-blur-md px-4 py-1.5 text-xs sm:text-sm font-bold text-white shadow-xs">
                <Waves className="h-4 w-4 text-terracotta" />
                <span>Sorridi. Sei al mare</span>
                <span className="text-white/40">•</span>
                <span className="inline-flex items-center gap-1 text-sky-100 font-medium text-xs">
                  <MapPin className="h-3.5 w-3.5 text-terracotta" />
                  Montesilvano (PE)
                </span>
              </div>

              <h1
                style={{ fontSize: "clamp(2.35rem, 5.2vw, 4.25rem)" }}
                className="mt-5 font-serif font-extrabold leading-[1.05] tracking-tight text-white drop-shadow-xs"
              >
                Il tuo stabilimento.
                <span
                  style={{ fontSize: "clamp(3rem, 6.6vw, 5.15rem)" }}
                  className="block font-cursive font-bold text-terracotta leading-[0.98] mt-1 drop-shadow-[0_4px_16px_rgba(0,0,0,0.28)]"
                >
                  La tua estate.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base sm:text-lg text-sky-50/95 leading-relaxed">
                Relax, divertimento e sicurezza per tutta la famiglia dal 1972.{" "}
                <strong className="font-bold text-white">
                  Al resto pensiamo noi!
                </strong>{" "}
                Scegli l&apos;ombrellone esatto sulla mappa interattiva con
                prezzo trasparente e{" "}
                <span className="underline decoration-terracotta decoration-2 underline-offset-4 font-semibold text-white">
                  Ricerca Smart Split-Stay
                </span>
                .
              </p>

              {/* Micro-Trust Badges */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/14 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-white">
                  <CheckCircle2 className="h-4 w-4 text-terracotta" />
                  60 Postazioni Numerate Live
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/14 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-white">
                  <CheckCircle2 className="h-4 w-4 text-terracotta" />
                  Sconto -10% (7gg) e -15% (14gg)
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/14 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-white">
                  <Star className="h-4 w-4 fill-terracotta text-terracotta" />
                  4.9/5 Recensioni Famiglie
                </span>
              </div>
            </motion.div>

            {/* Right 5 Cols: Floating Brand Emblem & Resort Highlights Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="lg:col-span-5 flex justify-center lg:justify-end"
            >
              <div className="w-full max-w-sm rounded-[30px] border border-white/30 bg-white/16 backdrop-blur-xl p-5 sm:p-6 text-white shadow-2xl">
                <div className="flex items-center gap-4">
                  <img
                    src="/images/logo.png"
                    alt="Emblema Ufficiale Dario Padovani"
                    className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-full object-cover bg-white p-1 shadow-lg ring-4 ring-terracotta/70"
                  />
                  <div>
                    <span className="inline-block rounded-full bg-terracotta px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-adriatic">
                      Storico Lido Abruzzese
                    </span>
                    <h2 className="mt-1.5 font-serif text-lg sm:text-xl font-bold leading-snug text-white">
                      Sabbia fine, fondale basso e ospitalità di famiglia
                    </h2>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/20 pt-4 text-center">
                  <div className="rounded-2xl bg-white/12 px-2 py-2.5">
                    <strong className="block font-serif text-lg sm:text-xl font-extrabold text-terracotta tabular-nums">
                      1972
                    </strong>
                    <span className="text-[10px] text-sky-100 block">
                      Anno fondazione
                    </span>
                  </div>
                  <div className="rounded-2xl bg-white/12 px-2 py-2.5">
                    <strong className="block font-serif text-lg sm:text-xl font-extrabold text-white tabular-nums">
                      Da €20
                    </strong>
                    <span className="text-[10px] text-sky-100 block">
                      Ombrellone + 2 lettini
                    </span>
                  </div>
                  <div className="rounded-2xl bg-white/12 px-2 py-2.5">
                    <strong className="block font-serif text-lg sm:text-xl font-extrabold text-terracotta tabular-nums">
                      100%
                    </strong>
                    <span className="text-[10px] text-sky-100 block">
                      Scelta su mappa
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Overlapping Floating Concierge Booking Dock */}
        <motion.form
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch();
          }}
          className="relative z-20 mx-auto -mt-10 sm:-mt-14 max-w-6xl rounded-[30px] border border-sand-border bg-white p-4 sm:p-6 shadow-[0_22px_55px_-12px_rgba(10,79,150,0.22)]"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-4">
              <label
                htmlFor="hero-checkin"
                className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-adriatic-light mb-1.5"
              >
                <CalendarDays className="h-3.5 w-3.5 text-adriatic-light" />
                Check-in (1° giorno in spiaggia)
              </label>
              <input
                id="hero-checkin"
                type="date"
                value={startDate}
                onChange={(e) => onChangeStartDate(e.target.value)}
                className="min-h-[50px] w-full rounded-2xl border border-sand-border bg-sand px-3.5 text-sm font-bold text-adriatic tabular-nums focus:border-adriatic-light focus:bg-white focus:outline-none transition-colors"
                required
              />
            </div>

            <div className="lg:col-span-4">
              <label
                htmlFor="hero-checkout"
                className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-adriatic-light mb-1.5"
              >
                <CalendarDays className="h-3.5 w-3.5 text-umbrella-smart" />
                Check-out (Ultimo giorno)
              </label>
              <input
                id="hero-checkout"
                type="date"
                min={startDate}
                value={endDate}
                onChange={(e) => onChangeEndDate(e.target.value)}
                className="min-h-[50px] w-full rounded-2xl border border-sand-border bg-sand px-3.5 text-sm font-bold text-adriatic tabular-nums focus:border-adriatic-light focus:bg-white focus:outline-none transition-colors"
                required
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="hero-guests"
                className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-adriatic-light mb-1.5"
              >
                <Users className="h-3.5 w-3.5 text-adriatic-light" />
                Ospiti
              </label>
              <select
                id="hero-guests"
                value={guests}
                onChange={(e) => onChangeGuests(Number(e.target.value))}
                className="min-h-[50px] w-full rounded-2xl border border-sand-border bg-sand px-3 text-sm font-bold text-adriatic focus:border-adriatic-light focus:bg-white focus:outline-none transition-colors"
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
                className="min-h-[50px] w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-terracotta px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-adriatic shadow-[0_10px_24px_-6px_rgba(252,163,17,0.65)] hover:bg-terracotta-hover hover:-translate-y-0.5 transition-all"
              >
                <Umbrella className="h-4 w-4 shrink-0" />
                <span>Cerca Posto</span>
              </button>
            </div>
          </div>

          {/* Quick Scenario Pills (44px touch targets) */}
          <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-between gap-2 border-t border-sand-border/80 pt-3.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-bold text-adriatic/70 mr-1">
                Date rapide:
              </span>
              <button
                type="button"
                onClick={() => onApplyPreset("NEXT_DAYS")}
                className="min-h-[44px] rounded-full border border-sand-border bg-sand px-4 text-xs font-bold text-adriatic hover:border-adriatic-light hover:bg-white transition-colors"
              >
                Prossimi 4 giorni
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset("WEEKEND")}
                className="min-h-[44px] rounded-full border border-sand-border bg-sand px-4 text-xs font-bold text-adriatic hover:border-adriatic-light hover:bg-white transition-colors"
              >
                Prossimo Weekend (+20%)
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset("AUGUST_SPLIT")}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-terracotta bg-terracotta-soft px-4 text-xs font-extrabold text-adriatic hover:bg-terracotta/25 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-umbrella-smart" />
                <span>10–17 Agosto • Demo Ricerca Smart Split-Stay</span>
              </button>
            </div>

            <span className="hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold text-umbrella-free">
              <span className="h-2 w-2 rounded-full bg-umbrella-free animate-pulse" />
              Disponibilità in tempo reale
            </span>
          </div>
        </motion.form>
      </div>
    </section>
  );
}
