"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Euro,
  ExternalLink,
  Loader2,
  LogOut,
  Percent,
  Sparkles,
  SunMedium,
  TrendingUp,
  Umbrella as UmbrellaIcon,
  Wrench,
} from "lucide-react";
import { AdminDashboardPayload, AdminUmbrellaSnapshot } from "@/lib/store";
import {
  addDaysIso,
  formatItalianDateFull,
  todayIsoLocal,
} from "@/lib/dates";
import { formatEuro } from "@/lib/pricing";
import { AdminAnalyticsCharts } from "@/components/admin/AdminAnalyticsCharts";
import { AdminUmbrellaDrawer } from "@/components/admin/AdminUmbrellaDrawer";

export function AdminDashboardClient({
  initialPayload,
}: {
  initialPayload: AdminDashboardPayload;
}) {
  const router = useRouter();
  const [data, setData] = useState<AdminDashboardPayload>(initialPayload);
  const [selectedDate, setSelectedDate] = useState(initialPayload.selectedDate);
  const [viewMode, setViewMode] = useState<"day" | "week">("day");
  const [loading, setLoading] = useState(false);
  const [activeUmbrellaId, setActiveUmbrellaId] = useState<string | null>(null);

  const loadDashboardForDate = useCallback(async (dateIso: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/dashboard?date=${dateIso}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (!res.ok) return;
      const payload = (await res.json()) as AdminDashboardPayload;
      setData(payload);
      setSelectedDate(payload.selectedDate);
    } finally {
      setLoading(false);
    }
  }, [router]);

  const handleDateChange = (nextIso: string) => {
    setSelectedDate(nextIso);
    void loadDashboardForDate(nextIso);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const activeSnapshot: AdminUmbrellaSnapshot | null =
    data.umbrellas.find((u) => u.umbrella.id === activeUmbrellaId) ?? null;

  const allUmbrellas = data.umbrellas.map((s) => s.umbrella);

  return (
    <div className="min-h-screen bg-sand pb-16">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-sand-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-adriatic text-white">
              <SunMedium className="h-5 w-5 text-terracotta" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-lg sm:text-xl font-semibold text-adriatic">
                  Dario Padovani • Direzione
                </h1>
                <span className="rounded-full bg-adriatic-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-adriatic">
                  Admin Live
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {formatItalianDateFull(selectedDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-sand-border bg-sand px-3.5 text-xs font-semibold text-adriatic hover:bg-sand-warm transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Vista Cliente</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-sand-border bg-white px-3.5 text-xs font-semibold text-slate-600 hover:border-red-300 hover:text-red-700 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Esci</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-7">
        {/* 1. Real-Time KPI Bar */}
        <section
          aria-label="Indicatori chiave di performance"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="rounded-2xl border border-sand-border bg-white p-4 shadow-coastal">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Occupazione Data</span>
              <Percent className="h-4 w-4 text-adriatic" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <strong className="text-2xl sm:text-3xl font-bold text-adriatic">
                {data.kpis.occupancyTodayPercent}%
              </strong>
              <span className="text-xs text-slate-500">
                ({data.kpis.occupiedTodayCount}/{data.kpis.totalUmbrellas} post.)
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-sand-border bg-white p-4 shadow-coastal">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Occupazione Media Mese</span>
              <BarChart3 className="h-4 w-4 text-terracotta" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <strong className="text-2xl sm:text-3xl font-bold text-adriatic">
                {data.kpis.avgMonthOccupancyPercent}%
              </strong>
              <span className="text-xs text-slate-500">finestra 30gg</span>
            </div>
          </div>

          <div className="rounded-2xl border border-sand-border bg-white p-4 shadow-coastal">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Ricavi del Periodo</span>
              <Euro className="h-4 w-4 text-umbrella-free" />
            </div>
            <div className="mt-2">
              <strong className="text-2xl sm:text-3xl font-bold text-adriatic">
                {formatEuro(data.kpis.periodRevenueCents)}
              </strong>
              <span className="block text-[11px] text-slate-500">
                30 giorni attorno alla data
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-sand-border bg-white p-4 shadow-coastal">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>RevPAU Medio</span>
              <TrendingUp className="h-4 w-4 text-adriatic" />
            </div>
            <div className="mt-2">
              <strong className="text-2xl sm:text-3xl font-bold text-adriatic">
                {formatEuro(data.kpis.revPauCents)}
              </strong>
              <span className="block text-[11px] text-slate-500">
                {formatEuro(data.kpis.dailyRevPauCents)}/gg per ombrellone
              </span>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-umbrella-smart/35 bg-amber-50/60 p-4 shadow-coastal">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
              <span>Split-Stay Attive</span>
              <Sparkles className="h-4 w-4 text-umbrella-smart" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <strong className="text-2xl sm:text-3xl font-bold text-amber-950">
                {data.kpis.activeSplitStayCount}
              </strong>
              <span className="text-xs text-amber-800">combinazioni Smart</span>
            </div>
          </div>
        </section>

        {/* 2. Interactive Admin Beach Map */}
        <section className="rounded-3xl border border-sand-border bg-white p-4 sm:p-6 shadow-coastal space-y-5">
          {/* Date & View Controls */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-sand-border pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-terracotta">
                Controllo Postazioni in Tempo Reale
              </span>
              <h2 className="font-serif text-xl sm:text-2xl text-adriatic">
                Mappa Gestionale Spiaggia (60 Ombrelloni)
              </h2>
              <p className="text-xs text-slate-500">
                Clicca su qualsiasi ombrellone per aprire storico completo,
                metriche, pagamenti e spostamenti.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-label="Giorno precedente"
                onClick={() => handleDateChange(addDaysIso(selectedDate, -1))}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-sand text-adriatic hover:bg-sand-warm"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="relative">
                <input
                  type="date"
                  aria-label="Seleziona data mappa gestionale"
                  value={selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-sand-border bg-sand px-3.5 text-xs sm:text-sm font-bold text-adriatic focus:border-adriatic focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                aria-label="Giorno successivo"
                onClick={() => handleDateChange(addDaysIso(selectedDate, 1))}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-sand text-adriatic hover:bg-sand-warm"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => handleDateChange(todayIsoLocal())}
                className="min-h-[44px] rounded-xl border border-sand-border bg-sand px-3.5 text-xs font-semibold text-adriatic hover:border-adriatic"
              >
                Oggi
              </button>

              <button
                type="button"
                onClick={() => handleDateChange(data.peakDemoDate)}
                className="min-h-[44px] rounded-xl border border-umbrella-smart/50 bg-amber-50 px-3.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                Picco 10 Ago
              </button>

              {/* Single Day vs Weekly Occupancy View */}
              <div className="flex rounded-xl border border-sand-border bg-sand p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("day")}
                  className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                    viewMode === "day"
                      ? "bg-adriatic text-white"
                      : "text-slate-600"
                  }`}
                >
                  Singolo Giorno
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("week")}
                  className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                    viewMode === "week"
                      ? "bg-adriatic text-white"
                      : "text-slate-600"
                  }`}
                >
                  Vista 7 Giorni
                </button>
              </div>

              {loading && (
                <Loader2 className="h-4 w-4 animate-spin text-terracotta" />
              )}
            </div>
          </div>

          {/* Status Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-umbrella-free" />
              Libero
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-umbrella-occupied" />
              Occupato Standard
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-umbrella-smart" />
              Occupato Split-Stay
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-slate-500" />
              Bloccato Manutenzione
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 ml-auto">
              <Calendar className="h-3.5 w-3.5" />
              {viewMode === "day"
                ? "Stato puntuale + ospite registrato"
                : "Saturazione sui prossimi 7 giorni (X/7 gg)"}
            </span>
          </div>

          {/* 5 Rows x 12 Umbrellas Grid */}
          <div className="overflow-x-auto coastal-scroll rounded-2xl border border-sand-border bg-sand p-3 sm:p-5">
            <div className="min-w-[760px] space-y-3.5">
              {[1, 2, 3, 4, 5].map((rowNum) => {
                const rowSnapshots = data.umbrellas
                  .filter((s) => s.umbrella.row === rowNum)
                  .sort((a, b) => a.umbrella.column - b.umbrella.column);
                const left = rowSnapshots.filter((s) => s.umbrella.column <= 6);
                const right = rowSnapshots.filter((s) => s.umbrella.column >= 7);

                const renderTile = (snap: AdminUmbrellaSnapshot) => {
                  const st = snap.statusOnDate;
                  let tileCls =
                    "bg-emerald-50 border-umbrella-free/40 text-adriatic hover:border-umbrella-free";
                  let dotCls = "bg-umbrella-free";

                  if (st === "MAINTENANCE") {
                    tileCls =
                      "bg-slate-200/80 border-slate-400 text-slate-700";
                    dotCls = "bg-slate-500";
                  } else if (st === "SPLIT_STAY") {
                    tileCls =
                      "bg-amber-50 border-umbrella-smart text-amber-950";
                    dotCls = "bg-umbrella-smart";
                  } else if (st === "OCCUPIED") {
                    tileCls =
                      "bg-red-50 border-umbrella-occupied/50 text-red-950";
                    dotCls = "bg-umbrella-occupied";
                  }

                  const guestLastName = snap.activeBookingOnDate
                    ? snap.activeBookingOnDate.customerName
                        .split(" ")
                        .slice(-1)[0]
                    : "Libero";

                  return (
                    <button
                      key={snap.umbrella.id}
                      type="button"
                      onClick={() => setActiveUmbrellaId(snap.umbrella.id)}
                      className={`min-h-[58px] rounded-xl border p-1.5 text-left transition-transform hover:scale-[1.03] active:scale-95 flex flex-col justify-between ${tileCls}`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-bold">
                          {snap.umbrella.code}
                        </span>
                        {st === "MAINTENANCE" ? (
                          <Wrench className="h-3 w-3 text-slate-600" />
                        ) : (
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${dotCls}`}
                          />
                        )}
                      </div>

                      {viewMode === "day" ? (
                        <span className="text-[10px] font-medium truncate w-full block">
                          {st === "MAINTENANCE" ? "Bloccato" : guestLastName}
                        </span>
                      ) : (
                        <div className="w-full space-y-0.5">
                          <span className="text-[10px] font-bold block">
                            {snap.weekOccupancyDays}/7 gg
                          </span>
                          <div className="h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                            <div
                              style={{
                                width: `${Math.round(
                                  (snap.weekOccupancyDays / 7) * 100
                                )}%`,
                              }}
                              className="h-full bg-adriatic"
                            />
                          </div>
                        </div>
                      )}
                    </button>
                  );
                };

                return (
                  <div
                    key={rowNum}
                    className="rounded-2xl border border-sand-border bg-white p-3"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-adriatic mb-2">
                      <span className="inline-flex items-center gap-1.5">
                        <UmbrellaIcon className="h-3.5 w-3.5 text-terracotta" />
                        Fila {rowNum}{" "}
                        {rowNum === 1
                          ? "(VIP Mare)"
                          : rowNum <= 3
                          ? "(Standard)"
                          : "(Relax)"}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Occupati oggi:{" "}
                        {
                          rowSnapshots.filter(
                            (s) =>
                              s.statusOnDate === "OCCUPIED" ||
                              s.statusOnDate === "SPLIT_STAY"
                          ).length
                        }
                        /12
                      </span>
                    </div>

                    <div className="grid grid-cols-[1fr_46px_1fr] gap-2 items-center">
                      <div className="grid grid-cols-6 gap-1.5">
                        {left.map(renderTile)}
                      </div>
                      <div className="h-full min-h-[54px] rounded-xl bg-[#EFE6D8] border border-dashed border-amber-900/25 flex items-center justify-center text-[9px] font-bold uppercase text-amber-950/70 text-center px-1">
                        Pass.
                      </div>
                      <div className="grid grid-cols-6 gap-1.5">
                        {right.map(renderTile)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Analytics & Recharts Suite */}
        <section aria-label="Statistiche e grafici di business">
          <AdminAnalyticsCharts analytics={data.analytics} />
        </section>
      </main>

      {/* Side Panel per Umbrella */}
      <AdminUmbrellaDrawer
        snapshot={activeSnapshot}
        allUmbrellas={allUmbrellas}
        selectedDate={selectedDate}
        onClose={() => setActiveUmbrellaId(null)}
        onRefresh={() => loadDashboardForDate(selectedDate)}
      />
    </div>
  );
}
