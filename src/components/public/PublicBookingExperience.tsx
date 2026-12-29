"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  Compass,
  Filter,
  Loader2,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  BookingExtras,
  SplitStayProposal,
  UmbrellaAvailabilityItem,
} from "@/types/beach";
import {
  addDaysIso,
  formatItalianDateShort,
  parseIsoDateUTC,
  formatIsoDateUTC,
  todayIsoLocal,
} from "@/lib/dates";
import {
  calculateBookingPrice,
  DEFAULT_EXTRAS,
  formatEuro,
} from "@/lib/pricing";
import { PublicHeader } from "@/components/public/PublicHeader";
import { HeroSection } from "@/components/public/HeroSection";
import { SplitStayBanner } from "@/components/public/SplitStayBanner";
import { InteractiveBeachMap } from "@/components/public/InteractiveBeachMap";
import { BookingSummaryPanel } from "@/components/public/BookingSummaryPanel";
import { EditorialSections } from "@/components/public/EditorialSections";

export interface InitialAvailabilityPayload {
  startDate: string;
  endDate: string;
  totalDays: number;
  continuousAvailableCount: number;
  availability: UmbrellaAvailabilityItem[];
  splitStayProposals: SplitStayProposal[];
  peakDemoDates: { startDate: string; endDate: string };
}

export function PublicBookingExperience({
  initialData,
}: {
  initialData: InitialAvailabilityPayload;
}) {
  const [startDate, setStartDate] = useState(initialData.startDate);
  const [endDate, setEndDate] = useState(initialData.endDate);
  const [guests, setGuests] = useState(2);
  const [rowFilter, setRowFilter] = useState<number | null>(null);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [smartSearchManual, setSmartSearchManual] = useState(false);
  const [extras, setExtras] = useState<BookingExtras>(DEFAULT_EXTRAS);

  const [availability, setAvailability] = useState<UmbrellaAvailabilityItem[]>(
    initialData.availability
  );
  const [continuousCount, setContinuousCount] = useState(
    initialData.continuousAvailableCount
  );
  const [splitProposals, setSplitProposals] = useState<SplitStayProposal[]>(
    initialData.splitStayProposals
  );
  const [loadingMap, setLoadingMap] = useState(false);

  const [selectedUmbrellaId, setSelectedUmbrellaId] = useState<string | null>(
    null
  );
  const [selectedSplitProposalId, setSelectedSplitProposalId] = useState<
    string | null
  >(null);

  const isFirstRender = useRef(true);

  const fetchAvailability = useCallback(
    async (params: {
      sDate: string;
      eDate: string;
      rFilter: number | null;
      ext: BookingExtras;
    }) => {
      if (params.eDate < params.sDate) return;
      setLoadingMap(true);
      try {
        const qs = new URLSearchParams({
          startDate: params.sDate,
          endDate: params.eDate,
          row: params.rFilter ? String(params.rFilter) : "ALL",
          extraLounger: String(params.ext.extraLounger),
          directorChair: String(params.ext.directorChair),
          changingCabin: String(params.ext.changingCabin),
          parkingSpot: String(params.ext.parkingSpot),
        });
        const res = await fetch(`/api/availability?${qs.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as InitialAvailabilityPayload;
        setAvailability(data.availability);
        setContinuousCount(data.continuousAvailableCount);
        setSplitProposals(data.splitStayProposals);

        setSelectedUmbrellaId((prevId) => {
          if (!prevId) return null;
          const item = data.availability.find((a) => a.umbrella.id === prevId);
          return item && item.isAvailableFullRange && !item.umbrella.isBlocked
            ? prevId
            : null;
        });

        if (
          data.continuousAvailableCount === 0 &&
          data.splitStayProposals.length > 0
        ) {
          setSelectedUmbrellaId(null);
          setSelectedSplitProposalId((prevPropId) => {
            const stillExists = data.splitStayProposals.some(
              (p) => p.id === prevPropId
            );
            return stillExists ? prevPropId : data.splitStayProposals[0].id;
          });
        } else {
          setSelectedSplitProposalId((prevPropId) => {
            if (!prevPropId) return null;
            return data.splitStayProposals.some((p) => p.id === prevPropId)
              ? prevPropId
              : null;
          });
        }
      } finally {
        setLoadingMap(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    void fetchAvailability({
      sDate: startDate,
      eDate: endDate,
      rFilter: rowFilter,
      ext: extras,
    });
  }, [startDate, endDate, rowFilter, extras, fetchAvailability]);

  const handleChangeStartDate = (nextStart: string) => {
    setStartDate(nextStart);
    if (endDate < nextStart) {
      setEndDate(nextStart);
    }
  };

  const scrollToBookingSection = () => {
    const el = document.getElementById("prenota");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleApplyPreset = (
    preset: "NEXT_DAYS" | "WEEKEND" | "AUGUST_SPLIT"
  ) => {
    const today = todayIsoLocal();
    if (preset === "NEXT_DAYS") {
      setStartDate(addDaysIso(today, 1));
      setEndDate(addDaysIso(today, 4));
      setSelectedSplitProposalId(null);
    } else if (preset === "WEEKEND") {
      const dt = parseIsoDateUTC(today);
      const day = dt.getUTCDay();
      const daysUntilSat = (6 - day + 7) % 7 || 7;
      dt.setUTCDate(dt.getUTCDate() + daysUntilSat);
      const satIso = formatIsoDateUTC(dt);
      setStartDate(satIso);
      setEndDate(addDaysIso(satIso, 1));
      setSelectedSplitProposalId(null);
    } else if (preset === "AUGUST_SPLIT") {
      setStartDate(initialData.peakDemoDates.startDate);
      setEndDate(initialData.peakDemoDates.endDate);
      setRowFilter(null);
      setOnlyAvailable(false);
      setSmartSearchManual(true);
    }
    scrollToBookingSection();
  };

  const selectedUmbrella = useMemo(() => {
    if (!selectedUmbrellaId) return null;
    return (
      availability.find((a) => a.umbrella.id === selectedUmbrellaId)
        ?.umbrella ?? null
    );
  }, [availability, selectedUmbrellaId]);

  const singlePricing = useMemo(() => {
    if (!selectedUmbrella) return null;
    return calculateBookingPrice(selectedUmbrella, startDate, endDate, extras);
  }, [selectedUmbrella, startDate, endDate, extras]);

  const activeSplitProposal = useMemo(() => {
    if (!selectedSplitProposalId) return null;
    return (
      splitProposals.find((p) => p.id === selectedSplitProposalId) ?? null
    );
  }, [splitProposals, selectedSplitProposalId]);

  const showSplitStayBanner =
    (continuousCount === 0 || smartSearchManual) && splitProposals.length > 0;

  const liveTotalCents = activeSplitProposal
    ? activeSplitProposal.combinedPricing.totalCents
    : singlePricing?.totalCents ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-sand">
      <PublicHeader />

      <main className="flex-1">
        <HeroSection
          startDate={startDate}
          endDate={endDate}
          guests={guests}
          onChangeStartDate={handleChangeStartDate}
          onChangeEndDate={setEndDate}
          onChangeGuests={setGuests}
          onSubmitSearch={scrollToBookingSection}
          onApplyPreset={handleApplyPreset}
        />

        {/* 3. Sezione Core — Mappa Interattiva, Ricerca Smart & Calcolatore */}
        <section
          id="prenota"
          className="scroll-mt-24 py-8 sm:py-14 mx-auto max-w-7xl px-3 sm:px-6 lg:px-8"
        >
          {/* Editorial Section Header + 3-Step Visual Guide */}
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="font-cursive text-2xl sm:text-3xl font-bold text-adriatic-light block leading-none">
                Scegli il tuo posto al sole
              </span>
              <h2
                style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.5rem)" }}
                className="mt-1 font-serif font-extrabold text-adriatic tracking-tight"
              >
                Mappa Interattiva della Spiaggia
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-sand-border px-3.5 py-2 text-adriatic shadow-2xs">
                <Compass className="h-3.5 w-3.5 text-adriatic-light" />
                1. Filtra date e fila
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-sand-border px-3.5 py-2 text-adriatic shadow-2xs">
                <MousePointerClick className="h-3.5 w-3.5 text-terracotta" />
                2. Tocca l&apos;ombrellone
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-sand-border px-3.5 py-2 text-adriatic shadow-2xs">
                <ShieldCheck className="h-3.5 w-3.5 text-umbrella-free" />
                3. Blocco immediato online
              </span>
            </div>
          </div>

          {/* Instant Filter Command Bar */}
          <div className="rounded-[28px] border border-sand-border bg-white p-4 sm:p-5 shadow-coastal mb-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-adriatic mr-1.5">
                  <Filter className="h-3.5 w-3.5 text-adriatic-light" />
                  Fila:
                </span>
                {[
                  { label: "Tutte (60)", value: null },
                  { label: "Fila 1 VIP", value: 1 },
                  { label: "Fila 2", value: 2 },
                  { label: "Fila 3", value: 3 },
                  { label: "Fila 4", value: 4 },
                  { label: "Fila 5", value: 5 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setRowFilter(opt.value)}
                    className={`min-h-[44px] rounded-full px-4 text-xs font-bold transition-all ${
                      rowFilter === opt.value
                        ? "bg-adriatic text-white shadow-xs"
                        : "border border-sand-border bg-sand text-adriatic hover:border-adriatic-light hover:bg-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Only Available Toggle */}
                <button
                  type="button"
                  onClick={() => setOnlyAvailable((v) => !v)}
                  className={`min-h-[44px] rounded-full border px-4 text-xs font-bold transition-colors ${
                    onlyAvailable
                      ? "border-umbrella-free bg-emerald-50 text-umbrella-free"
                      : "border-sand-border bg-sand text-adriatic hover:border-umbrella-free/60"
                  }`}
                >
                  {onlyAvailable ? "✓ Solo liberi" : "Solo liberi"}
                </button>

                {/* Manual Ricerca Smart Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !smartSearchManual;
                    setSmartSearchManual(next);
                    if (
                      next &&
                      splitProposals.length > 0 &&
                      !selectedSplitProposalId
                    ) {
                      setSelectedUmbrellaId(null);
                      setSelectedSplitProposalId(splitProposals[0].id);
                    }
                  }}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors ${
                    smartSearchManual || continuousCount === 0
                      ? "border-umbrella-smart bg-amber-50 text-amber-950 shadow-2xs"
                      : "border-sand-border bg-sand text-adriatic hover:border-umbrella-smart"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-umbrella-smart" />
                  <span>
                    {continuousCount === 0
                      ? "Ricerca Smart Attiva"
                      : smartSearchManual
                      ? "Nascondi Ricerca Smart"
                      : "Attiva Ricerca Smart"}
                  </span>
                </button>

                {loadingMap && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-adriatic">
                    <Loader2 className="h-4 w-4 animate-spin text-adriatic-light" />
                    Aggiornamento...
                  </span>
                )}
              </div>
            </div>

            {/* Live Availability Status Strip */}
            <div className="mt-3.5 pt-3 border-t border-sand-border flex flex-wrap items-center justify-between gap-2 text-xs text-[#666666]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 font-bold text-adriatic border border-sand-border tabular-nums">
                  {formatItalianDateShort(startDate)} →{" "}
                  {formatItalianDateShort(endDate, true)}
                </span>
                {continuousCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-bold text-umbrella-free tabular-nums">
                    <span className="h-2 w-2 rounded-full bg-umbrella-free" />
                    {continuousCount} ombrelloni liberi tutto il periodo
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-3 py-1 font-bold text-amber-900 tabular-nums">
                    <Sparkles className="h-3.5 w-3.5 text-umbrella-smart" />
                    0 singoli continui • {splitProposals.length} soluzioni
                    Split-Stay pronte
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium text-[#666666]">
                Tocca un ombrellone sulla sabbia per vedere dotazione e prezzo
              </span>
            </div>
          </div>

          {/* 2-Column Desktop Layout (68% Map & Split-Stay / 32% Sticky Beach Pass) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8 space-y-6">
              {showSplitStayBanner && (
                <SplitStayBanner
                  proposals={splitProposals}
                  activeProposalId={selectedSplitProposalId}
                  isAutoTriggered={continuousCount === 0}
                  onSelectProposal={(proposal) => {
                    setSelectedUmbrellaId(null);
                    setSelectedSplitProposalId(proposal.id);
                  }}
                />
              )}

              <InteractiveBeachMap
                availability={availability}
                selectedUmbrellaId={selectedUmbrellaId}
                activeSplitProposal={activeSplitProposal}
                rowFilter={rowFilter}
                onlyAvailable={onlyAvailable}
                startDate={startDate}
                endDate={endDate}
                onSelectSingleUmbrella={(umbId) => {
                  setSelectedSplitProposalId(null);
                  setSelectedUmbrellaId(umbId);
                }}
              />
            </div>

            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <BookingSummaryPanel
                startDate={startDate}
                endDate={endDate}
                guests={guests}
                selectedUmbrella={selectedUmbrella}
                singlePricing={singlePricing}
                activeSplitProposal={activeSplitProposal}
                extras={extras}
                onChangeExtras={setExtras}
                onClearSelection={() => {
                  setSelectedUmbrellaId(null);
                  setSelectedSplitProposalId(null);
                }}
                onBookingCompleted={() => {
                  setSelectedUmbrellaId(null);
                  setSelectedSplitProposalId(null);
                  void fetchAvailability({
                    sDate: startDate,
                    eDate: endDate,
                    rFilter: rowFilter,
                    ext: extras,
                  });
                }}
              />
            </div>
          </div>
        </section>

        <EditorialSections />
      </main>

      {/* Mobile Sticky Bottom Booking CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-border bg-white/95 backdrop-blur-xl px-4 py-3 shadow-[0_-10px_30px_-10px_rgba(10,79,150,0.18)] lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold text-[#666666] truncate">
              {formatItalianDateShort(startDate)} –{" "}
              {formatItalianDateShort(endDate)} •{" "}
              {activeSplitProposal
                ? `Split-Stay (${activeSplitProposal.segments
                    .map((s) => s.umbrella.code)
                    .join("→")})`
                : selectedUmbrella
                ? `Postazione ${selectedUmbrella.code}`
                : "Scegli sulla mappa"}
            </span>
            <span className="text-lg font-extrabold text-adriatic tabular-nums">
              {liveTotalCents > 0 ? formatEuro(liveTotalCents) : "Da €20/gg"}
            </span>
          </div>

          <a
            href={
              selectedUmbrella || activeSplitProposal
                ? "#riepilogo-checkout"
                : "#prenota"
            }
            className="min-h-[48px] shrink-0 inline-flex items-center gap-1.5 rounded-full bg-terracotta px-5 py-2.5 text-xs sm:text-sm font-extrabold text-adriatic shadow-xs hover:bg-terracotta-hover transition-colors"
          >
            <span>Procedi alla prenotazione</span>
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
