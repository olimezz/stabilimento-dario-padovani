"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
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

    // Client-side Zod validation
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
        className="rounded-3xl border-2 border-umbrella-free bg-white p-6 shadow-coastal space-y-4"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-umbrella-free/15 px-3.5 py-1 text-xs font-bold text-umbrella-free">
          <CheckCircle2 className="h-4 w-4" />
          Prenotazione Confermata
        </div>
        <h3 className="font-serif text-2xl text-adriatic">
          Ti aspettiamo in spiaggia!
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          La tua prenotazione è stata registrata con codice{" "}
          <strong className="font-mono text-adriatic bg-sand px-2 py-0.5 rounded">
            {confirmedResult.groupCode}
          </strong>
          .
        </p>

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
                <span className="block text-slate-500">
                  {formatItalianDateShort(bk.startDate)} –{" "}
                  {formatItalianDateShort(bk.endDate)}
                </span>
              </div>
              <span className="font-bold text-adriatic">
                {formatEuro(bk.totalCents)}
              </span>
            </div>
          ))}
          <div className="pt-2 flex items-center justify-between text-sm font-bold text-adriatic">
            <span>Totale confermato (IVA incl.)</span>
            <span>{formatEuro(confirmedResult.totalCents)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmedResult(null)}
          className="min-h-[48px] w-full rounded-xl bg-adriatic px-5 py-3 text-sm font-semibold text-white hover:bg-adriatic-light transition-colors"
        >
          Effettua un&apos;altra prenotazione
        </button>
      </div>
    );
  }

  return (
    <div
      id="riepilogo-checkout"
      className="rounded-3xl border border-sand-border bg-white p-5 sm:p-6 shadow-coastal space-y-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-sand-border pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-adriatic-light">
            Preventivo in Tempo Reale
          </span>
          <h3 className="font-serif text-xl text-adriatic">
            Il tuo Soggiorno al Mare
          </h3>
        </div>
        <Receipt className="h-5 w-5 text-adriatic" />
      </div>

      {/* Date Summary Pill */}
      <div className="rounded-2xl bg-sand p-3.5 border border-sand-border flex items-center justify-between text-xs">
        <div>
          <span className="text-slate-500 block">Periodo selezionato</span>
          <strong className="text-sm text-adriatic">
            {formatItalianDateShort(startDate)} →{" "}
            {formatItalianDateShort(endDate, true)}
          </strong>
        </div>
        <span className="rounded-xl bg-white px-3 py-1.5 font-bold text-adriatic border border-sand-border">
          {totalDays > 0 ? `${totalDays} gg` : "Date"} • {guests} osp.
        </span>
      </div>

      {/* Selected Umbrella or Split-Stay Card */}
      {!hasSelection ? (
        <div className="rounded-2xl border border-dashed border-sand-muted bg-sand/60 p-5 text-center space-y-2">
          <UmbrellaIcon className="h-7 w-7 text-adriatic/50 mx-auto" />
          <p className="text-sm font-semibold text-adriatic">
            Nessuna postazione selezionata
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            Tocca un ombrellone verde sulla mappa interattiva oppure scegli una
            combinazione <strong>Ricerca Smart</strong> per calcolare subito il
            preventivo.
          </p>
        </div>
      ) : activeSplitProposal ? (
        <div className="rounded-2xl border-2 border-umbrella-smart/50 bg-amber-50/70 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-950">
              <Sparkles className="h-4 w-4 text-umbrella-smart" />
              Ricerca Smart ({activeSplitProposal.changesCount} cambio)
            </span>
            <button
              type="button"
              onClick={onClearSelection}
              className="min-h-[36px] px-2 text-xs font-semibold text-slate-500 underline hover:text-adriatic"
            >
              Cambia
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
                  <span className="block text-[11px] text-slate-500">
                    Dal {formatItalianDateShort(seg.startDate)} al{" "}
                    {formatItalianDateShort(seg.endDate)} ({seg.days} gg)
                  </span>
                </div>
                <span className="font-bold text-adriatic">
                  {formatEuro(seg.pricing.totalCents)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        selectedUmbrella && (
          <div className="rounded-2xl border-2 border-umbrella-selected/40 bg-blue-50/40 p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-umbrella-selected">
                Postazione Singola Continua
              </span>
              <h4 className="font-serif text-lg font-semibold text-adriatic">
                Ombrellone {selectedUmbrella.code} (#{selectedUmbrella.number})
              </h4>
              <p className="text-xs text-slate-600">
                {selectedUmbrella.zoneLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearSelection}
              className="min-h-[44px] px-3 rounded-xl border border-sand-border bg-white text-xs font-semibold text-slate-600 hover:text-adriatic"
            >
              Rimuovi
            </button>
          </div>
        )
      )}

      {/* Selectable Extras */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Servizi Extra Giornalieri
        </h4>

        {/* Extra Lounger Stepper */}
        <div className="flex items-center justify-between rounded-xl border border-sand-border bg-sand/50 px-3.5 py-2">
          <div>
            <span className="text-xs font-semibold text-adriatic block">
              {EXTRA_PRICING_CENTS.extraLounger.label}
            </span>
            <span className="text-[11px] text-slate-500">
              +{formatEuro(EXTRA_PRICING_CENTS.extraLounger.dailyCents)} / giorno
            </span>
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
            <span className="w-5 text-center text-sm font-bold text-adriatic">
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
        <div className="flex items-center justify-between rounded-xl border border-sand-border bg-sand/50 px-3.5 py-2">
          <div>
            <span className="text-xs font-semibold text-adriatic block">
              {EXTRA_PRICING_CENTS.directorChair.label}
            </span>
            <span className="text-[11px] text-slate-500">
              +{formatEuro(EXTRA_PRICING_CENTS.directorChair.dailyCents)} / giorno
            </span>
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
            <span className="w-5 text-center text-sm font-bold text-adriatic">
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
            className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-left flex items-center justify-between transition-colors ${
              extras.changingCabin
                ? "border-adriatic bg-adriatic-soft text-adriatic"
                : "border-sand-border bg-sand/50 text-slate-700"
            }`}
          >
            <div>
              <span className="text-xs font-semibold block">
                {EXTRA_PRICING_CENTS.changingCabin.label}
              </span>
              <span className="text-[11px] opacity-80">
                +{formatEuro(EXTRA_PRICING_CENTS.changingCabin.dailyCents)}/gg
              </span>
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
            className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-left flex items-center justify-between transition-colors ${
              extras.parkingSpot
                ? "border-adriatic bg-adriatic-soft text-adriatic"
                : "border-sand-border bg-sand/50 text-slate-700"
            }`}
          >
            <div>
              <span className="text-xs font-semibold block">
                {EXTRA_PRICING_CENTS.parkingSpot.label}
              </span>
              <span className="text-[11px] opacity-80">
                +{formatEuro(EXTRA_PRICING_CENTS.parkingSpot.dailyCents)}/gg
              </span>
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
        <div className="rounded-2xl border border-sand-border bg-sand p-4 space-y-2 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-slate-500 text-[11px] mb-1">
            Dettaglio Trasparente Prezzo
          </h4>

          {singlePricing && !activeSplitProposal && (
            <>
              <div className="flex justify-between text-slate-700">
                <span>
                  Tariffa base ({formatEuro(singlePricing.baseDailyRateCents)} ×{" "}
                  {singlePricing.days} gg)
                </span>
                <span className="font-semibold">
                  {formatEuro(singlePricing.baseSubtotalCents)}
                </span>
              </div>

              {singlePricing.weekendSurchargeCents > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>
                    Maggiorazione Weekend +20% ({singlePricing.weekendDays} gg)
                  </span>
                  <span className="font-semibold">
                    +{formatEuro(singlePricing.weekendSurchargeCents)}
                  </span>
                </div>
              )}

              {singlePricing.highSeasonSurchargeCents > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>
                    Alta Stagione Agosto +30% ({singlePricing.highSeasonDays} gg)
                  </span>
                  <span className="font-semibold">
                    +{formatEuro(singlePricing.highSeasonSurchargeCents)}
                  </span>
                </div>
              )}

              {singlePricing.discountCents > 0 && (
                <div className="flex justify-between text-umbrella-free font-semibold">
                  <span>
                    Sconto Multi-giorno (-{singlePricing.discountPercent}%)
                  </span>
                  <span>-{formatEuro(singlePricing.discountCents)}</span>
                </div>
              )}

              {singlePricing.extrasLines.map((line) => (
                <div key={line.key} className="flex justify-between text-slate-600">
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
              <div className="flex justify-between text-slate-700">
                <span>
                  Tariffa base combinata ({activeSplitProposal.combinedPricing.totalDays}{" "}
                  gg)
                </span>
                <span className="font-semibold">
                  {formatEuro(
                    activeSplitProposal.combinedPricing.baseSubtotalCents
                  )}
                </span>
              </div>
              {activeSplitProposal.combinedPricing.weekendSurchargeCents > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Maggiorazione Weekend (+20%)</span>
                  <span className="font-semibold">
                    +
                    {formatEuro(
                      activeSplitProposal.combinedPricing.weekendSurchargeCents
                    )}
                  </span>
                </div>
              )}
              {activeSplitProposal.combinedPricing.highSeasonSurchargeCents >
                0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Alta Stagione Agosto (+30%)</span>
                  <span className="font-semibold">
                    +
                    {formatEuro(
                      activeSplitProposal.combinedPricing.highSeasonSurchargeCents
                    )}
                  </span>
                </div>
              )}
              {activeSplitProposal.combinedPricing.discountCents > 0 && (
                <div className="flex justify-between text-umbrella-free font-semibold">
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
                <div className="flex justify-between text-slate-600">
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
              <span className="text-sm font-bold text-adriatic block">
                Totale IVA inclusa
              </span>
              <span className="text-[11px] text-slate-500">
                di cui IVA 22%:{" "}
                {formatEuro(
                  activeSplitProposal
                    ? activeSplitProposal.combinedPricing.vatIncludedCents
                    : singlePricing?.vatIncludedCents ?? 0
                )}
              </span>
            </div>
            <span className="text-2xl font-bold text-adriatic">
              {formatEuro(totalCents)}
            </span>
          </div>
        </div>
      )}

      {/* Checkout Form */}
      <form onSubmit={handleCheckout} className="space-y-3 pt-1" noValidate>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Dati Intestatario Prenotazione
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
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Nome e Cognome *
          </label>
          <input
            id="bk-name"
            type="text"
            required
            placeholder="Es. Giulia Contarini"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand/60 px-3.5 text-sm text-adriatic placeholder:text-slate-400 focus:border-adriatic focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          <div>
            <label
              htmlFor="bk-email"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Email per conferma *
            </label>
            <input
              id="bk-email"
              type="email"
              required
              placeholder="nome@esempio.it"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand/60 px-3.5 text-sm text-adriatic placeholder:text-slate-400 focus:border-adriatic focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="bk-phone"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Cellulare / WhatsApp *
            </label>
            <input
              id="bk-phone"
              type="tel"
              required
              placeholder="+39 347 000 0000"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand/60 px-3.5 text-sm text-adriatic placeholder:text-slate-400 focus:border-adriatic focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="bk-notes"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Richieste speciali (opzionale)
          </label>
          <textarea
            id="bk-notes"
            rows={2}
            placeholder="Es. Passeggino, orario arrivo, allergie per servizio bar..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-sand-border bg-sand/60 p-3 text-sm text-adriatic placeholder:text-slate-400 focus:border-adriatic focus:bg-white focus:outline-none"
          />
        </div>

        {/* Mandatory Unchecked GDPR Privacy Consent */}
        <label className="min-h-[44px] flex items-start gap-3 rounded-xl border border-sand-border bg-sand/50 p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={privacyAccepted}
            onChange={(e) => setPrivacyAccepted(e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded border-slate-300 accent-adriatic shrink-0"
          />
          <span className="text-xs text-slate-600 leading-relaxed">
            Dichiaro di aver letto e accettato l&apos;
            <Link
              href="/privacy-policy"
              className="font-semibold text-adriatic underline hover:text-terracotta"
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
          className="min-h-[50px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-5 py-3 text-sm font-bold text-adriatic shadow-xs hover:bg-terracotta-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Verifica e conferma in corso...</span>
            </>
          ) : (
            <>
              <span>
                {activeSplitProposal
                  ? `Prenota Split-Stay (${formatEuro(totalCents)})`
                  : hasSelection
                  ? `Conferma Prenotazione (${formatEuro(totalCents)})`
                  : "Seleziona un ombrellone per procedere"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 text-center">
          <ShieldCheck className="h-3.5 w-3.5 text-umbrella-free shrink-0" />
          Verifica tariffaria lato server e blocco istantaneo postazione
        </p>
      </form>
    </div>
  );
}
