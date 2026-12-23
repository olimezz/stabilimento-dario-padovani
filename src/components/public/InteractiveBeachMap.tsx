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
import { BeachUmbrellaIcon } from "@/components/shared/BeachUmbrellaIcon";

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

  const getCodeBadgeStyle = (status: UmbrellaMapStatus): string => {
    switch (status) {
      case "FREE":
        return "bg-white/95 text-emerald-900 border-emerald-600/40";
      case "OCCUPIED":
        return "bg-white/90 text-red-900 border-red-600/35";
      case "SELECTED":
        return "bg-umbrella-selected text-white border-blue-900 shadow-xs";
      case "SMART_PROPOSAL":
        return "bg-umbrella-smart text-white border-amber-900 shadow-xs";
      case "MAINTENANCE":
        return "bg-slate-200/95 text-slate-700 border-slate-400";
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

    const isHighlighted =
      status === "SELECTED" || status === "SMART_PROPOSAL";

    return (
      <button
        key={item.umbrella.id}
        type="button"
        onClick={() => setInspectedItem(item)}
        aria-label={`Ombrellone ${item.umbrella.code} postazione ${item.umbrella.number}, Fila ${item.umbrella.row}, stato ${status}`}
        className={`group relative min-h-[60px] min-w-[48px] rounded-2xl px-0.5 py-1 flex flex-col items-center justify-center transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-adriatic ${
          isHighlighted ? "scale-105 z-10" : ""
        } ${status === "OCCUPIED" ? "opacity-90 hover:opacity-100" : ""} ${
          status === "MAINTENANCE" ? "opacity-75" : ""
        } ${isDimmedByFilter ? "opacity-20 pointer-events-none" : ""}`}
      >
        {splitInfo && (
          <span className="absolute -top-1.5 right-0 z-20 flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full bg-adriatic text-[10px] font-bold text-white shadow ring-2 ring-white">
            {splitInfo.order}°
          </span>
        )}
        {status === "MAINTENANCE" && (
          <span className="absolute top-0 right-0 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-slate-700 text-white shadow">
            <Wrench className="h-2.5 w-2.5" />
          </span>
        )}

        <BeachUmbrellaIcon
          status={status}
          className="w-11 h-10 sm:w-12 sm:h-11 drop-shadow-[0_2px_2px_rgba(92,62,28,0.22)] transition-transform group-hover:scale-105"
        />

        <span
          className={`-mt-1 rounded-full border px-1.5 py-0.5 text-[10px] font-bold leading-none tracking-tight ${getCodeBadgeStyle(
            status
          )}`}
        >
          {item.umbrella.code}
        </span>
      </button>
    );
  };

  return (
    <div className="rounded-3xl border border-sand-border bg-white p-4 sm:p-6 shadow-coastal">
      {/* Map Top Controls & Umbrella-Shaped Legend */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-sand-border pb-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <BeachUmbrellaIcon
              status="FREE"
              showLoungers={false}
              className="w-6 h-5 shrink-0"
            />
            Libero
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <BeachUmbrellaIcon
              status="OCCUPIED"
              showLoungers={false}
              className="w-6 h-5 shrink-0"
            />
            Occupato
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <BeachUmbrellaIcon
              status="SELECTED"
              showLoungers={false}
              className="w-6 h-5 shrink-0"
            />
            Selezionato
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <BeachUmbrellaIcon
              status="SMART_PROPOSAL"
              showLoungers={false}
              className="w-6 h-5 shrink-0"
            />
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

      {/* Mobile Scroll Hint when in panoramic mode */}
      {mobileViewMode === "panoramic" && (
        <p className="mt-3 text-[11px] text-slate-500 flex items-center gap-1 md:hidden">
          <Info className="h-3.5 w-3.5 text-terracotta shrink-0" />
          Scorri orizzontalmente la spiaggia o passa a &ldquo;Griglia Compatta&rdquo;. Tocca un ombrellone per i dettagli.
        </p>
      )}

      {/* Full Beach Scene Container: Sea + Shoreline Foam + Golden Sand + Wooden Boardwalk */}
      <div
        className={`mt-4 rounded-3xl border border-[#DFC9A6] overflow-hidden shadow-inner ${
          mobileViewMode === "panoramic"
            ? "overflow-x-auto coastal-scroll"
            : ""
        }`}
      >
        <div
          className={
            mobileViewMode === "panoramic" ? "min-w-[720px]" : "w-full"
          }
        >
          {/* Adriatic Sea & Foaming Shoreline Header */}
          <div className="relative beach-sea-water pt-4 pb-8 px-4 sm:px-6 text-white">
            {/* Subtle shimmering water wave ripples */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 44"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 top-2 h-8 w-full opacity-25"
            >
              <path
                d="M0 18 Q 50 6 100 18 T 200 18 T 300 18 T 400 18 T 500 18 T 600 18 T 700 18 T 800 18"
                stroke="#FFFFFF"
                strokeWidth="2"
                fill="none"
              />
              <path
                d="M40 32 Q 90 22 140 32 T 240 32 T 340 32 T 440 32 T 540 32 T 640 32 T 740 32"
                stroke="#E0F2FE"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>

            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Waves className="h-5 w-5 text-sky-100" />
                <span className="font-serif text-sm sm:text-base font-semibold tracking-wide drop-shadow-2xs">
                  Mare Adriatico — Battigia &amp; Riva
                </span>
              </div>
              <span className="rounded-full bg-white/15 backdrop-blur-xs px-3 py-0.5 text-[10px] uppercase tracking-widest text-sky-50 font-semibold border border-white/20">
                Fronte Mare Nord-Est
              </span>
            </div>

            {/* Organic Wave Foam Transition onto Wet Sand */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 48"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 -bottom-px h-7 w-full"
            >
              <path
                d="M0,16 C120,38 240,2 360,20 C480,38 600,6 720,22 C840,38 960,8 1080,22 C1140,29 1175,20 1200,14 L1200,48 L0,48 Z"
                fill="#FFFFFF"
                fillOpacity="0.68"
              />
              <path
                d="M0,26 C130,44 260,12 390,28 C520,44 650,16 780,30 C910,44 1050,18 1200,26 L1200,48 L0,48 Z"
                fill="#DEC399"
              />
            </svg>
          </div>

          {/* Sunlit Golden Beach Sand Area */}
          <div className="relative beach-sand-surface px-3 sm:px-5 pt-4 pb-5">
            {/* Fine organic sand grain texture layer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 beach-sand-grain opacity-75"
            />

            {/* Subtle decorative coastal shells on the sand margins */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#B9925D]/45"
              fill="currentColor"
            >
              <path d="M12 2L14.4 8.5L21 9.2L16 13.7L17.5 20.5L12 17L6.5 20.5L8 13.7L3 9.2L9.6 8.5L12 2Z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute bottom-20 right-4 h-4 w-4 text-[#B9925D]/40"
              fill="currentColor"
            >
              <path d="M12 2L14.4 8.5L21 9.2L16 13.7L17.5 20.5L12 17L6.5 20.5L8 13.7L3 9.2L9.6 8.5L12 2Z" />
            </svg>

            {/* Continuous Central Wooden Boardwalk behind rows in panoramic view */}
            {mobileViewMode === "panoramic" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-16 left-1/2 -translate-x-1/2 w-[50px] beach-boardwalk opacity-95 rounded-b-lg"
              />
            )}

            {/* Rows of Beach Umbrellas on the Sand */}
            <div
              className={`relative z-10 ${
                mobileViewMode === "panoramic" ? "space-y-4" : "space-y-5"
              }`}
            >
              {rows.map((rowNum) => {
                const meta = ROW_METADATA[rowNum];
                const rowItems = availability
                  .filter((a) => a.umbrella.row === rowNum)
                  .sort((a, b) => a.umbrella.column - b.umbrella.column);
                const leftWing = rowItems.filter((a) => a.umbrella.column <= 6);
                const rightWing = rowItems.filter((a) => a.umbrella.column >= 7);

                const hasSameRowSplit =
                  activeSplitProposal &&
                  activeSplitProposal.segments.every(
                    (s) => s.umbrella.row === rowNum
                  );

                return (
                  <div
                    key={rowNum}
                    className="rounded-2xl border border-[#D4B483]/55 bg-[#FFFBF2]/30 backdrop-blur-[1px] p-2.5 sm:p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-lg px-2.5 py-0.5 text-[10px] font-bold tracking-wide shadow-2xs ${
                            rowNum === 1
                              ? "bg-adriatic text-white"
                              : rowNum <= 3
                              ? "bg-white/90 text-adriatic border border-adriatic/20"
                              : "bg-[#FFF9ED]/90 text-amber-950 border border-[#D4B483]"
                          }`}
                        >
                          {meta.badge}
                        </span>
                        <h4 className="font-serif text-sm sm:text-base font-semibold text-adriatic drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
                          {meta.title}
                        </h4>
                        {hasSameRowSplit && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/95 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 border border-umbrella-smart/50 shadow-2xs">
                            <Sparkles className="h-3 w-3 text-umbrella-smart" />
                            Cambio Smart su questa fila
                          </span>
                        )}
                      </div>
                      <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-bold text-terracotta border border-[#DFC49C]">
                        Base {meta.rateLabel}
                      </span>
                    </div>

                    {mobileViewMode === "panoramic" ? (
                      <div className="grid grid-cols-[1fr_56px_1fr] items-center gap-2">
                        {/* Lato Levante Cols 1-6 */}
                        <div className="grid grid-cols-6 gap-1 sm:gap-1.5">
                          {leftWing.map(renderUmbrellaButton)}
                        </div>

                        {/* Boardwalk marker label centered on wooden walkway */}
                        <div
                          aria-label="Passerella centrale in legno"
                          className="flex h-full min-h-[56px] flex-col items-center justify-center text-center"
                        >
                          {rowNum === 3 && (
                            <span className="rounded-md bg-[#6B4423]/80 px-1 py-0.5 text-[8px] font-bold uppercase tracking-widest text-amber-50 shadow-2xs">
                              Passe-
                              <br />
                              rella
                            </span>
                          )}
                        </div>

                        {/* Lato Ponente Cols 7-12 */}
                        <div className="grid grid-cols-6 gap-1 sm:gap-1.5">
                          {rightWing.map(renderUmbrellaButton)}
                        </div>
                      </div>
                    ) : (
                      /* Compact Mobile Grid per Row (Zero horizontal scroll on 375px) */
                      <div className="space-y-2.5">
                        <div>
                          <span className="text-[11px] font-bold text-amber-950/75 block mb-1">
                            Lato Levante (01–06)
                          </span>
                          <div className="grid grid-cols-6 gap-1">
                            {leftWing.map(renderUmbrellaButton)}
                          </div>
                        </div>
                        <div className="beach-boardwalk rounded-lg py-1.5 text-center text-[10px] font-bold uppercase tracking-widest text-amber-950">
                          Passerella Centrale in Legno
                        </div>
                        <div>
                          <span className="text-[11px] font-bold text-amber-950/75 block mb-1">
                            Lato Ponente (07–12)
                          </span>
                          <div className="grid grid-cols-6 gap-1">
                            {rightWing.map(renderUmbrellaButton)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Wooden Boardwalk & Beach Club Services Terrace at Bottom */}
              <div className="pt-2">
                <div className="rounded-2xl border border-[#B89365]/60 bg-[#FAF3E6]/92 backdrop-blur-xs p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 shadow-xs">
                  <div className="rounded-xl border border-sand-border bg-white/95 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-adriatic">
                    <Coffee className="h-4 w-4 text-terracotta shrink-0" />
                    <span>Sunset Bar &amp; Ristorante di Pesce</span>
                  </div>
                  <div className="rounded-xl border border-sand-border bg-white/95 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-adriatic">
                    <ShowerHead className="h-4 w-4 text-adriatic shrink-0" />
                    <span>Docce Calde Solari &amp; Cabine</span>
                  </div>
                  <div className="rounded-xl border border-sand-border bg-white/95 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-adriatic">
                    <UmbrellaIcon className="h-4 w-4 text-umbrella-free shrink-0" />
                    <span>Reception, Wi-Fi Fibra &amp; Area Kids</span>
                  </div>
                </div>
              </div>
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
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl beach-sand-surface p-2 border border-[#DFC9A6]">
                    <BeachUmbrellaIcon
                      status={getStatus(inspectedItem)}
                      className="w-12 h-11"
                    />
                  </div>
                  <div>
                    <span className="inline-block rounded-full bg-adriatic-soft px-3 py-0.5 text-xs font-bold text-adriatic">
                      Postazione #{inspectedItem.umbrella.number} • Fila{" "}
                      {inspectedItem.umbrella.row}
                    </span>
                    <h3
                      id="umbrella-drawer-title"
                      className="mt-1 font-serif text-2xl text-adriatic"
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
