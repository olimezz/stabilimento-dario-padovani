"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Armchair,
  ArrowRight,
  Car,
  CheckCircle2,
  DoorClosed,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  Ticket,
  Umbrella as UmbrellaIcon,
} from "lucide-react";
import {
  Booking,
  BookingExtras,
  PriceBreakdown,
  SplitStayProposal,
  Umbrella,
} from "@/types/beach";
import { formatItalianDateShort } from "@/lib/dates";
import { EXTRA_PRICING_CENTS, formatEuro } from "@/lib/pricing";
import { publicBookingSchema } from "@/lib/validation";

interface BookingSummaryPanelProps {
  startDate: string;
  endDate: string;
  guests: number;
  selectedUmbrella: Umbrella | null;
  singlePricing: PriceBreakdown | null;
  activeSplitProposal: SplitStayProposal | null;
  extras: BookingExtras;
  onChangeExtras: (next: BookingExtras) => void;
  onClearSelection: () => void;
  onBookingCompleted: () => void;
}

export function BookingSummaryPanel({
  startDate,
  endDate,
  guests,
  selectedUmbrella,
  singlePricing,
  activeSplitProposal,
  extras,
  onChangeExtras,
  onClearSelection,
  onBookingCompleted,
}: BookingSummaryPanelProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  // Strictly NOT pre-checked per GDPR & Section 5
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  // Anti-spam hidden honeypot
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedResult, setConfirmedResult] = useState<{
    groupCode: string;
    bookings: Booking[];
    totalCents: number;
  } | null>(null);

  const hasSelection = Boolean(selectedUmbrella || activeSplitProposal);

  const totalCents = activeSplitProposal
    ? activeSplitProposal.combinedPricing.totalCents
    : singlePricing?.totalCents ?? 0;

  const totalDays = activeSplitProposal
    ? activeSplitProposal.combinedPricing.totalDays
    : singlePricing?.days ?? 0;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!selectedUmbrella && !activeSplitProposal) {
      setErrorMessage(
        "Seleziona un ombrellone sulla mappa o una proposta Ricerca Smart."
      );
      return;
    }

    const segments = activeSplitProposal
      ? activeSplitProposal.segments.map((seg) => ({
          umbrellaId: seg.umbrella.id,
          startDate: seg.startDate,
          endDate: seg.endDate,
        }))
      : [
          {
            umbrellaId: selectedUmbrella!.id,
            startDate,
            endDate,
          },
        ];

    const payload = {
      customerName,
      customerEmail,
      customerPhone,
      guests,
      segments,
      extras,
      notes,
      privacyAccepted,
      websiteHoneypot,
      expectedTotalCents: totalCents,
    };

    const validated = publicBookingSchema.safeParse(payload);
    if (!validated.success) {
      const flat = validated.error.flatten();
      const firstErr =
        Object.values(flat.fieldErrors).flat()[0] ||
        flat.formErrors[0] ||
        "Verifica i dati inseriti.";
      setErrorMessage(firstErr);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(
          data.error || "Si è verificato un errore durante la prenotazione."
        );
        return;
      }

      setConfirmedResult({
        groupCode: data.groupCode,
        bookings: data.bookings,
        totalCents: data.serverTotalCents,
      });
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setNotes("");
      setPrivacyAccepted(false);
      onBookingCompleted();
    } catch {
      setErrorMessage(
        "Connessione temporaneamente assente. Riprova tra qualche istante."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedResult) {
    return (
      <div
        id="riepilogo-checkout"
        className="overflow-hidden rounded-[30px] border-2 border-umbrella-free bg-white shadow-coastal-lg"
      >
        <div className="bg-gradient-to-r from-umbrella-free to-emerald-600 p-6 text-white">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
            <CheckCircle2 className="h-4 w-4" />
            Beach Pass Confermato
          </div>
          <h3 className="mt-2 font-serif text-2xl font-extrabold">
            Sorridi, ti aspettiamo al mare!
          </h3>
          <p className="mt-1 text-xs text-emerald-50">
            Codice prenotazione:{" "}
            <strong className="font-mono text-sm bg-white/20 px-2 py-0.5 rounded">
              {confirmedResult.groupCode}
            </strong>
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-2xl border border-sand-border bg-sand p-4 space-y-2 text-xs">
            {confirmedResult.bookings.map((bk) => (
              <div
                key={bk.id}
                className="flex items-center justify-between gap-2 border-b border-sand-border last:border-b-0 pb-2 last:pb-0"
              >
                <div>
                  <strong className="text-adriatic">
                    Ombrellone {bk.umbrellaCode} (#{bk.umbrellaNumber})
                  </strong>
                  <span className="block text-[#666666]">
                    {formatItalianDateShort(bk.startDate)} –{" "}
                    {formatItalianDateShort(bk.endDate)}
                  </span>
                </div>
                <span className="font-bold text-adriatic tabular-nums">
                  {formatEuro(bk.totalCents)}
                </span>
              </div>
            ))}
            <div className="pt-2 flex items-center justify-between text-sm font-extrabold text-adriatic tabular-nums">
              <span>Totale confermato (IVA incl.)</span>
              <span>{formatEuro(confirmedResult.totalCents)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setConfirmedResult(null)}
            className="min-h-[48px] w-full rounded-full bg-adriatic px-5 py-3 text-sm font-bold text-white hover:bg-adriatic-light transition-colors"
          >
            Effettua un&apos;altra prenotazione
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      id="riepilogo-checkout"
      className="overflow-hidden rounded-[30px] border border-sand-border bg-white shadow-coastal-lg"
    >
      {/* Beach Club Boarding-Pass Top Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #0A4F96 0%, #0077B6 100%)",
        }}
        className="p-5 sm:p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-100">
            <Ticket className="h-3.5 w-3.5 text-terracotta" />
            Beach Pass • Preventivo Live
          </span>
          <span className="text-xs font-bold text-sky-100 tabular-nums">
            {totalDays > 0 ? `${totalDays} gg` : "Date"} • {guests} osp.
          </span>
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-sky-200/90 block">
              Check-in → Check-out
            </span>
            <strong className="font-serif text-base sm:text-lg font-bold text-white tabular-nums">
              {formatItalianDateShort(startDate)} →{" "}
              {formatItalianDateShort(endDate, true)}
            </strong>
          </div>
          <div className="text-right">
            <span className="text-[11px] uppercase tracking-wider text-sky-200/90 block">
              Totale IVA incl.
            </span>
            <strong className="font-serif text-2xl sm:text-3xl font-extrabold text-terracotta tabular-nums leading-none">
              {hasSelection ? formatEuro(totalCents) : "—"}
            </strong>
          </div>
        </div>
      </div>

      {/* Perforated Boarding-Pass Divider */}
      <div
        aria-hidden="true"
        className="relative flex items-center justify-between bg-white px-2 -mt-2.5"
      >
        <span className="h-5 w-5 -ml-4 rounded-full bg-sand border-r border-sand-border" />
        <div className="flex-1 border-t-2 border-dashed border-sand-border mx-2" />
        <span className="h-5 w-5 -mr-4 rounded-full bg-sand border-l border-sand-border" />
      </div>

      {/* Main Card Body */}
      <div className="px-5 pb-6 pt-3 sm:px-6 space-y-5">
        {/* Selected Umbrella or Split-Stay Card */}
        {!hasSelection ? (
          <div className="rounded-2xl border-2 border-dashed border-sand-muted bg-sand/70 p-5 text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-adriatic-light shadow-2xs">
              <UmbrellaIcon className="h-6 w-6" />
            </div>
            <p className="text-sm font-bold text-adriatic">
              Tocca un ombrellone sulla spiaggia
            </p>
            <p className="text-xs text-[#666666] leading-relaxed">
              Scegli una postazione libera (verde) oppure attiva una soluzione{" "}
              <strong>Ricerca Smart</strong> (ambra) per calcolare il prezzo al
              centesimo.
            </p>
          </div>
        ) : activeSplitProposal ? (
          <div className="rounded-2xl border-2 border-umbrella-smart/50 bg-amber-50/75 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
                <Sparkles className="h-4 w-4 text-umbrella-smart" />
                Split-Stay ({activeSplitProposal.changesCount} cambio)
              </span>
              <button
                type="button"
                onClick={onClearSelection}
                className="min-h-[36px] px-2 text-xs font-bold text-[#666666] underline hover:text-adriatic"
              >
                Modifica
              </button>
            </div>
            <div className="space-y-1.5 text-xs">
              {activeSplitProposal.segments.map((seg, i) => (
                <div
                  key={seg.umbrella.id}
                  className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-amber-200/80"
                >
                  <div>
                    <strong className="text-adriatic">
                      {i + 1}° Postazione #{seg.umbrella.number} (
                      {seg.umbrella.code})
                    </strong>
                    <span className="block text-[11px] text-[#666666]">
                      Dal {formatItalianDateShort(seg.startDate)} al{" "}
                      {formatItalianDateShort(seg.endDate)} ({seg.days} gg)
                    </span>
                  </div>
                  <span className="font-bold text-adriatic tabular-nums">
                    {formatEuro(seg.pricing.totalCents)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          selectedUmbrella && (
            <div className="rounded-2xl border-2 border-umbrella-selected/35 bg-blue-50/45 p-4 flex items-center justify-between gap-2">
              <div>
                <span className="inline-block rounded-full bg-umbrella-selected px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Postazione Riservata
                </span>
                <h4 className="mt-1 font-serif text-lg font-extrabold text-adriatic">
                  Ombrellone {selectedUmbrella.code} (#{selectedUmbrella.number})
                </h4>
                <p className="text-xs text-[#666666]">
                  {selectedUmbrella.zoneLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={onClearSelection}
                className="min-h-[44px] px-3 rounded-xl border border-sand-border bg-white text-xs font-bold text-[#666666] hover:text-adriatic"
              >
                Cambia
              </button>
            </div>
          )
        )}

        {/* Selectable Extras */}
        <div className="space-y-2.5">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-adriatic-light">
            Personalizza con Servizi Extra
          </h4>

          {/* Extra Lounger Stepper */}
          <div className="flex items-center justify-between rounded-2xl border border-sand-border bg-sand/70 px-3.5 py-2">
            <div className="flex items-center gap-2.5">
              <Sun className="h-4 w-4 text-adriatic-light shrink-0" />
              <div>
                <span className="text-xs font-bold text-adriatic block">
                  {EXTRA_PRICING_CENTS.extraLounger.label}
                </span>
                <span className="text-[11px] text-[#666666] tabular-nums">
                  +{formatEuro(EXTRA_PRICING_CENTS.extraLounger.dailyCents)} / gg
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Rimuovi lettino aggiuntivo"
                onClick={() =>
                  onChangeExtras({
                    ...extras,
                    extraLounger: Math.max(0, extras.extraLounger - 1),
                  })
                }
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-white text-adriatic disabled:opacity-40"
                disabled={extras.extraLounger === 0}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-5 text-center text-sm font-extrabold text-adriatic tabular-nums">
                {extras.extraLounger}
              </span>
              <button
                type="button"
                aria-label="Aggiungi lettino aggiuntivo"
                onClick={() =>
                  onChangeExtras({
                    ...extras,
                    extraLounger: Math.min(2, extras.extraLounger + 1),
                  })
                }
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-white text-adriatic disabled:opacity-40"
                disabled={extras.extraLounger >= 2}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Director Chair Stepper */}
          <div className="flex items-center justify-between rounded-2xl border border-sand-border bg-sand/70 px-3.5 py-2">
            <div className="flex items-center gap-2.5">
              <Armchair className="h-4 w-4 text-adriatic-light shrink-0" />
              <div>
                <span className="text-xs font-bold text-adriatic block">
                  {EXTRA_PRICING_CENTS.directorChair.label}
                </span>
                <span className="text-[11px] text-[#666666] tabular-nums">
                  +{formatEuro(EXTRA_PRICING_CENTS.directorChair.dailyCents)} /
                  gg
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Rimuovi sedia regista"
                onClick={() =>
                  onChangeExtras({
                    ...extras,
                    directorChair: Math.max(0, extras.directorChair - 1),
                  })
                }
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-white text-adriatic disabled:opacity-40"
                disabled={extras.directorChair === 0}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-5 text-center text-sm font-extrabold text-adriatic tabular-nums">
                {extras.directorChair}
              </span>
              <button
                type="button"
                aria-label="Aggiungi sedia regista"
                onClick={() =>
                  onChangeExtras({
                    ...extras,
                    directorChair: Math.min(2, extras.directorChair + 1),
                  })
                }
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-white text-adriatic disabled:opacity-40"
                disabled={extras.directorChair >= 2}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Cabin & Parking Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() =>
                onChangeExtras({
                  ...extras,
                  changingCabin: !extras.changingCabin,
                })
              }
              className={`min-h-[48px] w-full rounded-2xl border px-3.5 py-2.5 text-left flex items-center justify-between transition-colors ${
                extras.changingCabin
                  ? "border-adriatic bg-adriatic-soft text-adriatic"
                  : "border-sand-border bg-sand/70 text-[#333333]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <DoorClosed className="h-4 w-4 text-adriatic-light shrink-0" />
                <div>
                  <span className="text-xs font-bold block text-adriatic">
                    {EXTRA_PRICING_CENTS.changingCabin.label}
                  </span>
                  <span className="text-[11px] text-[#666666] tabular-nums">
                    +{formatEuro(EXTRA_PRICING_CENTS.changingCabin.dailyCents)}
                    /gg
                  </span>
                </div>
              </div>
              <span
                className={`h-5 w-5 rounded-md flex items-center justify-center text-xs font-bold ${
                  extras.changingCabin
                    ? "bg-adriatic text-white"
                    : "border border-slate-300 bg-white"
                }`}
              >
                {extras.changingCabin ? "✓" : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeExtras({
                  ...extras,
                  parkingSpot: !extras.parkingSpot,
                })
              }
              className={`min-h-[48px] w-full rounded-2xl border px-3.5 py-2.5 text-left flex items-center justify-between transition-colors ${
                extras.parkingSpot
                  ? "border-adriatic bg-adriatic-soft text-adriatic"
                  : "border-sand-border bg-sand/70 text-[#333333]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Car className="h-4 w-4 text-adriatic-light shrink-0" />
                <div>
                  <span className="text-xs font-bold block text-adriatic">
                    {EXTRA_PRICING_CENTS.parkingSpot.label}
                  </span>
                  <span className="text-[11px] text-[#666666] tabular-nums">
                    +{formatEuro(EXTRA_PRICING_CENTS.parkingSpot.dailyCents)}/gg
                  </span>
                </div>
              </div>
              <span
                className={`h-5 w-5 rounded-md flex items-center justify-center text-xs font-bold ${
                  extras.parkingSpot
                    ? "bg-adriatic text-white"
                    : "border border-slate-300 bg-white"
                }`}
              >
                {extras.parkingSpot ? "✓" : ""}
              </span>
            </button>
          </div>
        </div>

        {/* Transparent Price Breakdown */}
        {hasSelection && (
          <div className="rounded-2xl border border-sand-border bg-sand p-4 space-y-2 text-xs tabular-nums">
            <h4 className="font-extrabold uppercase tracking-wider text-adriatic-light text-[11px] mb-1">
              Dettaglio Trasparente Tariffa
            </h4>

            {singlePricing && !activeSplitProposal && (
              <>
                <div className="flex justify-between text-[#333333]">
                  <span>
                    Tariffa base ({formatEuro(singlePricing.baseDailyRateCents)}{" "}
                    × {singlePricing.days} gg)
                  </span>
                  <span className="font-bold text-adriatic">
                    {formatEuro(singlePricing.baseSubtotalCents)}
                  </span>
                </div>

                {singlePricing.weekendSurchargeCents > 0 && (
                  <div className="flex justify-between text-[#666666]">
                    <span>
                      Maggiorazione Weekend +20% ({singlePricing.weekendDays} gg)
                    </span>
                    <span className="font-semibold">
                      +{formatEuro(singlePricing.weekendSurchargeCents)}
                    </span>
                  </div>
                )}

                {singlePricing.highSeasonSurchargeCents > 0 && (
                  <div className="flex justify-between text-[#666666]">
                    <span>
                      Alta Stagione Agosto +30% ({singlePricing.highSeasonDays}{" "}
                      gg)
                    </span>
                    <span className="font-semibold">
                      +{formatEuro(singlePricing.highSeasonSurchargeCents)}
                    </span>
                  </div>
                )}

                {singlePricing.discountCents > 0 && (
                  <div className="flex justify-between text-umbrella-free font-bold">
                    <span>
                      Sconto Multi-giorno (-{singlePricing.discountPercent}%)
                    </span>
                    <span>-{formatEuro(singlePricing.discountCents)}</span>
                  </div>
                )}

                {singlePricing.extrasLines.map((line) => (
                  <div
                    key={line.key}
                    className="flex justify-between text-[#666666]"
                  >
                    <span>
                      {line.label} (×{line.quantity} • {line.days} gg)
                    </span>
                    <span className="font-semibold">
                      +{formatEuro(line.totalCents)}
                    </span>
                  </div>
                ))}
              </>
            )}

            {activeSplitProposal && (
              <>
                <div className="flex justify-between text-[#333333]">
                  <span>
                    Tariffa base combinata (
                    {activeSplitProposal.combinedPricing.totalDays} gg)
                  </span>
                  <span className="font-bold text-adriatic">
                    {formatEuro(
                      activeSplitProposal.combinedPricing.baseSubtotalCents
                    )}
                  </span>
                </div>
                {activeSplitProposal.combinedPricing.weekendSurchargeCents >
                  0 && (
                  <div className="flex justify-between text-[#666666]">
                    <span>Maggiorazione Weekend (+20%)</span>
                    <span className="font-semibold">
                      +
                      {formatEuro(
                        activeSplitProposal.combinedPricing
                          .weekendSurchargeCents
                      )}
                    </span>
                  </div>
                )}
                {activeSplitProposal.combinedPricing.highSeasonSurchargeCents >
                  0 && (
                  <div className="flex justify-between text-[#666666]">
                    <span>Alta Stagione Agosto (+30%)</span>
                    <span className="font-semibold">
                      +
                      {formatEuro(
                        activeSplitProposal.combinedPricing
                          .highSeasonSurchargeCents
                      )}
                    </span>
                  </div>
                )}
                {activeSplitProposal.combinedPricing.discountCents > 0 && (
                  <div className="flex justify-between text-umbrella-free font-bold">
                    <span>
                      Sconto Soggiorno Lungo (-
                      {activeSplitProposal.combinedPricing.discountPercent}%)
                    </span>
                    <span>
                      -
                      {formatEuro(
                        activeSplitProposal.combinedPricing.discountCents
                      )}
                    </span>
                  </div>
                )}
                {activeSplitProposal.combinedPricing.extrasTotalCents > 0 && (
                  <div className="flex justify-between text-[#666666]">
                    <span>Servizi Extra selezionati</span>
                    <span className="font-semibold">
                      +
                      {formatEuro(
                        activeSplitProposal.combinedPricing.extrasTotalCents
                      )}
                    </span>
                  </div>
                )}
              </>
            )}

            <div className="border-t border-sand-border pt-2.5 mt-2 flex items-baseline justify-between">
              <div>
                <span className="text-sm font-extrabold text-adriatic block">
                  Totale IVA inclusa
                </span>
                <span className="text-[11px] text-[#666666]">
                  di cui IVA 22%:{" "}
                  {formatEuro(
                    activeSplitProposal
                      ? activeSplitProposal.combinedPricing.vatIncludedCents
                      : singlePricing?.vatIncludedCents ?? 0
                  )}
                </span>
              </div>
              <span className="text-2xl font-extrabold text-adriatic">
                {formatEuro(totalCents)}
              </span>
            </div>
          </div>
        )}

        {/* Checkout Form */}
        <form onSubmit={handleCheckout} className="space-y-3 pt-1" noValidate>
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-adriatic-light">
            Dati Intestatario Beach Pass
          </h4>

          {/* Anti-Spam Hidden Honeypot */}
          <div
            aria-hidden="true"
            className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
          >
            <label htmlFor="dp-website-hp">Leave this field empty</label>
            <input
              id="dp-website-hp"
              type="text"
              name="websiteHoneypot"
              tabIndex={-1}
              autoComplete="off"
              value={websiteHoneypot}
              onChange={(e) => setWebsiteHoneypot(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="bk-name"
              className="block text-xs font-semibold text-[#333333] mb-1"
            >
              Nome e Cognome *
            </label>
            <input
              id="bk-name"
              type="text"
              autoComplete="name"
              required
              placeholder="Es. Marco Ferretti"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm text-adriatic placeholder:text-slate-400 focus:border-adriatic-light focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <div>
              <label
                htmlFor="bk-email"
                className="block text-xs font-semibold text-[#333333] mb-1"
              >
                Email per conferma *
              </label>
              <input
                id="bk-email"
                type="email"
                autoComplete="email"
                required
                placeholder="nome@esempio.it"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm text-adriatic placeholder:text-slate-400 focus:border-adriatic-light focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="bk-phone"
                className="block text-xs font-semibold text-[#333333] mb-1"
              >
                Cellulare / WhatsApp *
              </label>
              <input
                id="bk-phone"
                type="tel"
                autoComplete="tel"
                required
                placeholder="+39 347 000 0000"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm text-adriatic placeholder:text-slate-400 focus:border-adriatic-light focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="bk-notes"
              className="block text-xs font-semibold text-[#333333] mb-1"
            >
              Richieste speciali (opzionale)
            </label>
            <textarea
              id="bk-notes"
              rows={2}
              placeholder="Es. Passeggino, orario arrivo, servizio bar..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-sand-border bg-sand p-3 text-sm text-adriatic placeholder:text-slate-400 focus:border-adriatic-light focus:bg-white focus:outline-none"
            />
          </div>

          {/* Mandatory Unchecked GDPR Privacy Consent */}
          <label className="min-h-[44px] flex items-start gap-3 rounded-xl border border-sand-border bg-sand/70 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="mt-0.5 h-5 w-5 rounded border-slate-300 accent-adriatic shrink-0"
            />
            <span className="text-xs text-[#666666] leading-relaxed">
              Dichiaro di aver letto e accettato l&apos;
              <Link
                href="/privacy-policy"
                className="font-bold text-adriatic underline hover:text-adriatic-light"
              >
                Informativa sulla Privacy (GDPR)
              </Link>{" "}
              per la gestione della prenotazione balneare. *
            </span>
          </label>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs font-medium text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-umbrella-occupied" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!hasSelection || submitting}
            className="min-h-[52px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-adriatic shadow-[0_10px_24px_-6px_rgba(252,163,17,0.65)] hover:bg-terracotta-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Conferma in corso...</span>
              </>
            ) : (
              <>
                <span>
                  {activeSplitProposal
                    ? `Prenota Split-Stay • ${formatEuro(totalCents)}`
                    : hasSelection
                    ? `Conferma Posto • ${formatEuro(totalCents)}`
                    : "Seleziona un ombrellone"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#666666] text-center">
            <ShieldCheck className="h-3.5 w-3.5 text-umbrella-free shrink-0" />
            Zero costi nascosti • Blocco immediato postazione numerata
          </p>
        </form>
      </div>
    </div>
  );
}
