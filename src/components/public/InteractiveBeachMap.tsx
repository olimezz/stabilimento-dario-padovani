"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Coffee,
  Grid2X2,
  Info,
  Map as MapIcon,
  ShowerHead,
  Sparkles,
  Umbrella as UmbrellaIcon,
  Waves,
  Wrench,
  X,
} from "lucide-react";
import {
  SplitStayProposal,
  UmbrellaAvailabilityItem,
  UmbrellaMapStatus,
} from "@/types/beach";
import { formatItalianDateShort } from "@/lib/dates";
import { formatEuro } from "@/lib/pricing";

interface InteractiveBeachMapProps {
  availability: UmbrellaAvailabilityItem[];
  selectedUmbrellaId: string | null;
  activeSplitProposal: SplitStayProposal | null;
  rowFilter: number | null;
  onlyAvailable: boolean;
  startDate: string;
  endDate: string;
  onSelectSingleUmbrella: (umbrellaId: string) => void;
}

const ROW_METADATA: Record<
  number,
  { title: string; subtitle: string; badge: string; rateLabel: string }
> = {
  1: {
    title: "Fila 1 • Fronte Mare VIP",
    subtitle: "Vista orizzonte libera, ombrelloni King Size & servizio bar",
    badge: "VIP MARE",
    rateLabel: "€35/gg",
  },
  2: {
    title: "Fila 2 • Centrale Prima Fascia",
    subtitle: "A pochi passi dalla battigia, comfort classico Adriatico",
    badge: "STANDARD",
    rateLabel: "€25/gg",
  },
  3: {
    title: "Fila 3 • Centrale Equilibrata",
    subtitle: "Ideale per famiglie, accesso immediato alla passerella",
    badge: "STANDARD",
    rateLabel: "€25/gg",
  },
  4: {
    title: "Fila 4 • Brezza & Relax",
    subtitle: "Spazi ampi e silenziosi vicini a docce calde e cabine",
    badge: "RELAX",
    rateLabel: "€20/gg",
  },
  5: {
    title: "Fila 5 • Pineta & Lounge",
    subtitle: "Comodissima per Sunset Bar, ristorante e area giochi bimbi",
    badge: "RELAX",
    rateLabel: "€20/gg",
  },
};

export function InteractiveBeachMap({
  availability,
  selectedUmbrellaId,
  activeSplitProposal,
  rowFilter,
  onlyAvailable,
  startDate,
  endDate,
  onSelectSingleUmbrella,
}: InteractiveBeachMapProps) {
  const [mobileViewMode, setMobileViewMode] = useState<"panoramic" | "compact">(
    "panoramic"
  );
  const [inspectedItem, setInspectedItem] =
    useState<UmbrellaAvailabilityItem | null>(null);

  // Map umbrellaId -> Split-Stay segment order (1, 2, 3) if part of active proposal
  const splitSegmentMap = new Map<
    string,
    { order: number; startDate: string; endDate: string }
  >();
  if (activeSplitProposal) {
    activeSplitProposal.segments.forEach((seg, idx) => {
      splitSegmentMap.set(seg.umbrella.id, {
        order: idx + 1,
        startDate: seg.startDate,
        endDate: seg.endDate,
      });
    });
  }

  const getStatus = (item: UmbrellaAvailabilityItem): UmbrellaMapStatus => {
    if (item.umbrella.isBlocked) return "MAINTENANCE";
    if (selectedUmbrellaId === item.umbrella.id) return "SELECTED";
    if (splitSegmentMap.has(item.umbrella.id)) return "SMART_PROPOSAL";
    if (item.isAvailableFullRange) return "FREE";
    return "OCCUPIED";
  };

  const rows = [1, 2, 3, 4, 5].filter((r) =>
    rowFilter === null ? true : r === rowFilter
  );

  const getButtonStyle = (status: UmbrellaMapStatus): string => {
    switch (status) {
      case "FREE":
        return "bg-umbrella-free text-white border-emerald-700/30 hover:brightness-105 shadow-2xs";
      case "OCCUPIED":
        return "bg-umbrella-occupied/90 text-white border-red-800/30 opacity-85 hover:opacity-100";
      case "SELECTED":
        return "bg-umbrella-selected text-white border-blue-900 ring-4 ring-umbrella-selected/30 scale-105 shadow-md";
      case "SMART_PROPOSAL":
        return "bg-umbrella-smart text-white border-amber-900 ring-4 ring-umbrella-smart/35 scale-105 shadow-md";
      case "MAINTENANCE":
        return "bg-slate-400 text-white border-slate-500 opacity-70";
    }
  };

  const renderUmbrellaButton = (item: UmbrellaAvailabilityItem) => {
    const status = getStatus(item);
    const splitInfo = splitSegmentMap.get(item.umbrella.id);
    const isDimmedByFilter =
      onlyAvailable &&
      status !== "FREE" &&
      status !== "SELECTED" &&
      status !== "SMART_PROPOSAL";

    return (
      <button
        key={item.umbrella.id}
        type="button"
        onClick={() => setInspectedItem(item)}
        aria-label={`Ombrellone ${item.umbrella.code} postazione ${item.umbrella.number}, Fila ${item.umbrella.row}, stato ${status}`}
        className={`relative min-h-[48px] min-w-[48px] rounded-xl border px-1.5 py-1 flex flex-col items-center justify-center transition-transform active:scale-95 ${getButtonStyle(
          status
        )} ${isDimmedByFilter ? "opacity-20 pointer-events-none" : ""}`}
      >
        {splitInfo && (
          <span className="absolute -top-2 -right-1.5 flex h-5 px-1.5 items-center justify-center rounded-full bg-adriatic text-[10px] font-bold text-white shadow">
            {splitInfo.order}°
          </span>
        )}
        <UmbrellaIcon className="h-3.5 w-3.5 opacity-95" />
        <span className="text-[11px] font-bold leading-tight tracking-tight mt-0.5">
          {item.umbrella.code}
        </span>
      </button>
    );
  };

  return (
    <div className="rounded-3xl border border-sand-border bg-white p-4 sm:p-6 shadow-coastal">
      {/* Map Top Controls & Legend */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-sand-border pb-4">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-3.5 w-3.5 rounded-full bg-umbrella-free inline-block" />
            Libero
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-3.5 w-3.5 rounded-full bg-umbrella-occupied inline-block" />
            Occupato
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-3.5 w-3.5 rounded-full bg-umbrella-selected inline-block" />
            Selezionato
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="h-3.5 w-3.5 rounded-full bg-umbrella-smart inline-block" />
            Ricerca Smart (Split-Stay)
          </span>
        </div>

        {/* Mobile ergonomic view mode toggle (44px touch targets) */}
        <div className="flex items-center gap-1.5 md:hidden self-start">
          <button
            type="button"
            onClick={() => setMobileViewMode("panoramic")}
            className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
              mobileViewMode === "panoramic"
                ? "bg-adriatic text-white"
                : "border border-sand-border bg-sand text-slate-700"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            Mappa Spiaggia
          </button>
          <button
            type="button"
            onClick={() => setMobileViewMode("compact")}
            className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
              mobileViewMode === "compact"
                ? "bg-adriatic text-white"
                : "border border-sand-border bg-sand text-slate-700"
            }`}
          >
            <Grid2X2 className="h-3.5 w-3.5" />
            Griglia Compatta
          </button>
        </div>
      </div>

      {/* Visual Split-Stay Connection Strip when a Split-Stay proposal is active */}
      {activeSplitProposal && (
        <div className="mt-4 rounded-2xl border border-umbrella-smart/40 bg-amber-50/90 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-950">
            <Sparkles className="h-4 w-4 text-umbrella-smart shrink-0" />
            <span>Percorso Split-Stay evidenziato:</span>
            {activeSplitProposal.segments.map((seg, i) => (
              <React.Fragment key={seg.umbrella.id}>
                <span className="inline-flex items-center gap-1 rounded-lg bg-umbrella-smart px-2.5 py-1 text-white font-bold">
                  {i + 1}° {seg.umbrella.code} (#{seg.umbrella.number}) •{" "}
                  {formatItalianDateShort(seg.startDate)}–
                  {formatItalianDateShort(seg.endDate)}
                </span>
                {i < activeSplitProposal.segments.length - 1 && (
                  <ArrowRight className="h-4 w-4 text-umbrella-smart" />
                )}
              </React.Fragment>
            ))}
          </div>
          <span className="text-[11px] font-semibold text-amber-800">
            {activeSplitProposal.proximityLabel}
          </span>
        </div>
      )}

      {/* Sea Shoreline Banner */}
      <div className="mt-4 rounded-2xl bg-gradient-to-r from-adriatic via-adriatic-light to-adriatic p-3.5 text-white shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Waves className="h-5 w-5 text-sky-200" />
            <span className="font-serif text-sm sm:text-base font-medium tracking-wide">
              Mare Adriatico — Battigia &amp; Riva
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-widest text-sky-100/90 font-semibold">
            Fronte Mare Nord-Est
          </span>
        </div>
      </div>

      {/* Mobile Scroll Hint when in panoramic mode */}
      {mobileViewMode === "panoramic" && (
        <p className="mt-2.5 text-[11px] text-slate-500 flex items-center gap-1 md:hidden">
          <Info className="h-3.5 w-3.5 text-terracotta shrink-0" />
          Scorri orizzontalmente la spiaggia o passa a &ldquo;Griglia Compatta&rdquo;. Tocca un ombrellone per i dettagli.
        </p>
      )}

      {/* Beach Rows Container */}
      <div
        className={`mt-4 rounded-2xl border border-sand-border bg-sand p-3 sm:p-5 ${
          mobileViewMode === "panoramic"
            ? "overflow-x-auto coastal-scroll"
            : ""
        }`}
      >
        <div
          className={
            mobileViewMode === "panoramic" ? "min-w-[690px] space-y-4" : "space-y-5"
          }
        >
          {rows.map((rowNum) => {
            const meta = ROW_METADATA[rowNum];
            const rowItems = availability
              .filter((a) => a.umbrella.row === rowNum)
              .sort((a, b) => a.umbrella.column - b.umbrella.column);
            const leftWing = rowItems.filter((a) => a.umbrella.column <= 6);
            const rightWing = rowItems.filter((a) => a.umbrella.column >= 7);

            // Check if active Split-Stay connects two adjacent umbrellas in this row
            const hasSameRowSplit =
              activeSplitProposal &&
              activeSplitProposal.segments.every(
                (s) => s.umbrella.row === rowNum
              );

            return (
              <div
                key={rowNum}
                className="rounded-2xl border border-sand-border bg-white/85 p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${
                        rowNum === 1
                          ? "bg-adriatic text-white"
                          : rowNum <= 3
                          ? "bg-adriatic-soft text-adriatic"
                          : "bg-sand-warm text-slate-700"
                      }`}
                    >
                      {meta.badge}
                    </span>
                    <h4 className="font-serif text-sm sm:text-base font-semibold text-adriatic">
                      {meta.title}
                    </h4>
                    {hasSameRowSplit && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 border border-umbrella-smart/40">
                        <Sparkles className="h-3 w-3 text-umbrella-smart" />
                        Cambio Smart su questa fila
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-terracotta">
                    Base {meta.rateLabel}
                  </span>
                </div>

                {mobileViewMode === "panoramic" ? (
                  <div className="grid grid-cols-[1fr_54px_1fr] items-center gap-2">
                    {/* Lato Levante Cols 1-6 */}
                    <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                      {leftWing.map(renderUmbrellaButton)}
                    </div>

                    {/* Central Wooden Walkway */}
                    <div
                      aria-label="Passerella centrale"
                      className="flex h-full min-h-[48px] flex-col items-center justify-center rounded-xl border border-dashed border-amber-800/30 bg-[#EFE6D8] px-1 text-center"
                    >
                      <span className="text-[9px] font-bold uppercase tracking-wider text-amber-950/75 leading-tight">
                        Passe-
                        <br />
                        rella
                      </span>
                    </div>

                    {/* Lato Ponente Cols 7-12 */}
                    <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                      {rightWing.map(renderUmbrellaButton)}
                    </div>
                  </div>
                ) : (
                  /* Compact Mobile Grid per Row (Zero horizontal scroll on 375px) */
                  <div className="space-y-2.5">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                        Lato Levante (01–06)
                      </span>
                      <div className="grid grid-cols-6 gap-1.5">
                        {leftWing.map(renderUmbrellaButton)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#EFE6D8] py-1 text-center text-[10px] font-bold uppercase tracking-widest text-amber-950/75">
                      Passerella Centrale in Legno
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                        Lato Ponente (07–12)
                      </span>
                      <div className="grid grid-cols-6 gap-1.5">
                        {rightWing.map(renderUmbrellaButton)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Beach Club Services Base Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            <div className="rounded-xl border border-sand-border bg-white px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-adriatic">
              <Coffee className="h-4 w-4 text-terracotta shrink-0" />
              <span>Sunset Bar &amp; Ristorante di Pesce</span>
            </div>
            <div className="rounded-xl border border-sand-border bg-white px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-adriatic">
              <ShowerHead className="h-4 w-4 text-adriatic shrink-0" />
              <span>Docce Calde Solari &amp; Cabine Private</span>
            </div>
            <div className="rounded-xl border border-sand-border bg-white px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-adriatic">
              <UmbrellaIcon className="h-4 w-4 text-umbrella-free shrink-0" />
              <span>Reception, Wi-Fi Fibra &amp; Area Kids</span>
            </div>
          </div>
        </div>
      </div>

      {/* Umbrella Detail Drawer / Modal on Tap */}
      <AnimatePresence>
        {inspectedItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="umbrella-drawer-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setInspectedItem(null)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-adriatic-dark/50 backdrop-blur-xs p-0 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-sand-border bg-white p-6 shadow-coastal-lg"
            >
              <div className="flex items-start justify-between gap-3 border-b border-sand-border pb-4">
                <div>
                  <span className="inline-block rounded-full bg-adriatic-soft px-3 py-0.5 text-xs font-bold text-adriatic">
                    Postazione #{inspectedItem.umbrella.number} • Fila{" "}
                    {inspectedItem.umbrella.row}
                  </span>
                  <h3
                    id="umbrella-drawer-title"
                    className="mt-1.5 font-serif text-2xl text-adriatic"
                  >
                    Ombrellone {inspectedItem.umbrella.code}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {inspectedItem.umbrella.zoneLabel} •{" "}
                    {inspectedItem.umbrella.column <= 6
                      ? "Lato Levante"
                      : "Lato Ponente"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedItem(null)}
                  aria-label="Chiudi scheda ombrellone"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border text-slate-500 hover:bg-sand hover:text-adriatic"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="py-4 space-y-4">
                {/* Daily Rate & Status */}
                <div className="flex items-center justify-between rounded-2xl bg-sand p-3.5 border border-sand-border">
                  <div>
                    <span className="text-xs text-slate-500 block">
                      Tariffa giornaliera base
                    </span>
                    <span className="text-xl font-bold text-adriatic">
                      {formatEuro(inspectedItem.umbrella.baseRateCents)}
                      <span className="text-xs font-normal text-slate-500">
                        {" "}
                        / giorno
                      </span>
                    </span>
                  </div>
                  <div>
                    {inspectedItem.umbrella.isBlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                        <Wrench className="h-3.5 w-3.5" />
                        In manutenzione
                      </span>
                    ) : inspectedItem.isAvailableFullRange ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-umbrella-free/15 px-3 py-1 text-xs font-bold text-umbrella-free">
                        <Check className="h-3.5 w-3.5" />
                        Disponibile ({inspectedItem.totalDaysCount} gg)
                      </span>
                    ) : splitSegmentMap.has(inspectedItem.umbrella.id) ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                        <Sparkles className="h-3.5 w-3.5 text-umbrella-smart" />
                        Tappa Split-Stay
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-umbrella-occupied">
                        Occupato ({inspectedItem.occupiedDaysCount}/
                        {inspectedItem.totalDaysCount} gg)
                      </span>
                    )}
                  </div>
                </div>

                {/* Included Equipment */}
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Dotazione inclusa nella postazione
                  </h4>
                  <ul className="space-y-1.5">
                    {inspectedItem.umbrella.includedItems.map((eq) => (
                      <li
                        key={eq}
                        className="flex items-center gap-2 text-sm text-slate-700"
                      >
                        <Check className="h-4 w-4 text-umbrella-free shrink-0" />
                        <span>{eq}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Partial Availability Hint if not free all days */}
                {!inspectedItem.isAvailableFullRange &&
                  !inspectedItem.umbrella.isBlocked && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                      {inspectedItem.freeDays.length > 0 ? (
                        <>
                          <strong>Disponibilità parziale:</strong> libero per{" "}
                          {inspectedItem.freeDays.length} su{" "}
                          {inspectedItem.totalDaysCount} giornate tra il{" "}
                          {formatItalianDateShort(startDate)} e il{" "}
                          {formatItalianDateShort(endDate)}. Attiva la{" "}
                          <strong>Ricerca Smart</strong> per abbinarlo
                          automaticamente a un ombrellone adiacente!
                        </>
                      ) : (
                        <>
                          Questa postazione è già riservata per l&apos;intero
                          intervallo selezionato (
                          {formatItalianDateShort(startDate)} –{" "}
                          {formatItalianDateShort(endDate)}).
                        </>
                      )}
                    </div>
                  )}
              </div>

              <div className="border-t border-sand-border pt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setInspectedItem(null)}
                  className="min-h-[48px] flex-1 rounded-xl border border-sand-border bg-sand px-4 text-sm font-semibold text-slate-700 hover:bg-sand-warm"
                >
                  Chiudi
                </button>
                {inspectedItem.isAvailableFullRange &&
                  !inspectedItem.umbrella.isBlocked && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSingleUmbrella(inspectedItem.umbrella.id);
                        setInspectedItem(null);
                      }}
                      className="min-h-[48px] flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-terracotta px-5 text-sm font-semibold text-white hover:bg-terracotta-hover transition-colors"
                    >
                      <Check className="h-4 w-4" />
                      {selectedUmbrellaId === inspectedItem.umbrella.id
                        ? "Già selezionato"
                        : "Aggiungi alla prenotazione"}
                    </button>
                  )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
