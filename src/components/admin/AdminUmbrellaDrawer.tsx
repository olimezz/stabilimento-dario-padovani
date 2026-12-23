"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRightLeft,
  CalendarPlus,
  CheckCircle2,
  Loader2,
  Phone,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { AdminUmbrellaSnapshot } from "@/lib/store";
import { Umbrella } from "@/types/beach";
import { addDaysIso, formatItalianDateShort } from "@/lib/dates";
import { formatEuro } from "@/lib/pricing";

interface AdminUmbrellaDrawerProps {
  snapshot: AdminUmbrellaSnapshot | null;
  allUmbrellas: Umbrella[];
  selectedDate: string;
  onClose: () => void;
  onRefresh: () => Promise<void>;
}

export function AdminUmbrellaDrawer({
  snapshot,
  allUmbrellas,
  selectedDate,
  onClose,
  onRefresh,
}: AdminUmbrellaDrawerProps) {
  const [showManualForm, setShowManualForm] = useState(false);
  const [mName, setMName] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mGuests, setMGuests] = useState(2);
  const [mStart, setMStart] = useState(selectedDate);
  const [mEnd, setMEnd] = useState(addDaysIso(selectedDate, 2));
  const [mStatus, setMStatus] = useState<"PAID" | "PENDING">("PAID");
  const [mNotes, setMNotes] = useState("");

  const [movingBookingId, setMovingBookingId] = useState<string | null>(null);
  const [targetUmbrellaId, setTargetUmbrellaId] = useState<string>("");

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  if (!snapshot) return null;

  const { umbrella, allBookings, metrics } = snapshot;

  const classifyTimeline = (start: string, end: string): "PAST" | "CURRENT" | "FUTURE" => {
    if (end < selectedDate) return "PAST";
    if (start > selectedDate) return "FUTURE";
    return "CURRENT";
  };

  const handleToggleMaintenance = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/umbrellas", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          umbrellaId: umbrella.id,
          isBlocked: !umbrella.isBlocked,
          blockReason: "Blocco tecnico manutenzione da dashboard",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Errore operazione." });
        return;
      }
      setFeedback({
        type: "ok",
        text: !umbrella.isBlocked
          ? `Postazione ${umbrella.code} bloccata per manutenzione.`
          : `Postazione ${umbrella.code} riattivata e prenotabile.`,
      });
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          umbrellaId: umbrella.id,
          customerName: mName,
          customerEmail: mEmail,
          customerPhone: mPhone,
          guests: mGuests,
          startDate: mStart,
          endDate: mEnd,
          paymentStatus: mStatus,
          notes: mNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error || "Impossibile registrare la prenotazione.",
        });
        return;
      }
      setFeedback({
        type: "ok",
        text: `Prenotazione manuale creata per ${mName}.`,
      });
      setMName("");
      setMEmail("");
      setMPhone("");
      setMNotes("");
      setShowManualForm(false);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleBookingAction = async (params: {
    bookingId: string;
    action: "MARK_PAID" | "MOVE_UMBRELLA" | "CANCEL";
    targetUmbrellaId?: string;
  }) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error || "Operazione non riuscita.",
        });
        return;
      }
      setFeedback({
        type: "ok",
        text:
          params.action === "MARK_PAID"
            ? "Pagamento registrato come SALDATO."
            : params.action === "MOVE_UMBRELLA"
            ? `Prenotazione spostata con successo.`
            : "Prenotazione annullata.",
      });
      setMovingBookingId(null);
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-drawer-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex justify-end bg-adriatic-dark/45 backdrop-blur-xs"
      >
        <motion.aside
          initial={{ opacity: 0, x: "100%" }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: "100%" }}
          transition={{ duration: 0.24 }}
          onClick={(e) => e.stopPropagation()}
          className="h-full w-full max-w-xl overflow-y-auto bg-white border-l border-sand-border p-5 sm:p-7 shadow-coastal-lg space-y-6"
        >
          {/* Drawer Header */}
          <div className="flex items-start justify-between gap-4 border-b border-sand-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-adriatic px-3 py-0.5 text-xs font-bold text-white">
                  Postazione #{umbrella.number}
                </span>
                <span className="text-xs font-semibold text-adriatic-light">
                  Fila {umbrella.row} • {formatEuro(umbrella.baseRateCents)}/gg
                </span>
              </div>
              <h2
                id="admin-drawer-title"
                className="mt-1.5 font-serif text-2xl sm:text-3xl text-adriatic"
              >
                Ombrellone {umbrella.code}
              </h2>
              <p className="text-xs text-slate-500">{umbrella.zoneLabel}</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi pannello ombrellone"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border text-slate-500 hover:bg-sand hover:text-adriatic"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Per-Umbrella Specific Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-sand-border bg-sand p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 block">
                Giorni Occupati
              </span>
              <strong className="text-xl font-bold text-adriatic">
                {metrics.occupiedDaysSeason} gg
              </strong>
            </div>
            <div className="rounded-2xl border border-sand-border bg-sand p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 block">
                Fatturato Postazione
              </span>
              <strong className="text-xl font-bold text-adriatic">
                {formatEuro(metrics.revenueCentsSeason)}
              </strong>
            </div>
            <div className="rounded-2xl border border-sand-border bg-sand p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 block">
                Occupazione 30gg
              </span>
              <strong className="text-xl font-bold text-adriatic-light">
                {metrics.occupancyRatePercent}%
              </strong>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={busy || umbrella.isBlocked}
              onClick={() => {
                setMStart(selectedDate);
                setMEnd(addDaysIso(selectedDate, 2));
                setShowManualForm((v) => !v);
              }}
              className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-4 py-2.5 text-xs font-bold text-adriatic hover:bg-terracotta-hover disabled:opacity-45 transition-colors"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Aggiungi prenotazione manuale</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={handleToggleMaintenance}
              className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
                umbrella.isBlocked
                  ? "border-umbrella-free bg-emerald-50 text-umbrella-free"
                  : "border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Wrench className="h-4 w-4" />
              <span>
                {umbrella.isBlocked
                  ? "Sblocca Manutenzione"
                  : "Blocca per Manutenzione"}
              </span>
            </button>
          </div>

          {/* Feedback Alert */}
          {feedback && (
            <div
              className={`rounded-xl border p-3 text-xs font-semibold flex items-center gap-2 ${
                feedback.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-umbrella-free"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {feedback.type === "ok" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Inline Manual Booking Form */}
          {showManualForm && (
            <form
              onSubmit={handleManualCreate}
              className="rounded-2xl border-2 border-terracotta/40 bg-sand p-4 space-y-3"
            >
              <h3 className="font-serif text-lg text-adriatic">
                Nuova Prenotazione Manuale su {umbrella.code}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Nome Cliente *
                  </label>
                  <input
                    type="text"
                    required
                    value={mName}
                    onChange={(e) => setMName(e.target.value)}
                    placeholder="Nome e Cognome"
                    className="min-h-[44px] w-full rounded-xl border border-sand-border bg-white px-3 text-xs text-adriatic"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Telefono *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mPhone}
                    onChange={(e) => setMPhone(e.target.value)}
                    placeholder="+39 347..."
                    className="min-h-[44px] w-full rounded-xl border border-sand-border bg-white px-3 text-xs text-adriatic"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={mEmail}
                    onChange={(e) => setMEmail(e.target.value)}
                    placeholder="cliente@email.it"
                    className="min-h-[44px] w-full rounded-xl border border-sand-border bg-white px-3 text-xs text-adriatic"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Stato Pagamento
                  </label>
                  <select
                    value={mStatus}
                    onChange={(e) =>
                      setMStatus(e.target.value as "PAID" | "PENDING")
                    }
                    className="min-h-[44px] w-full rounded-xl border border-sand-border bg-white px-3 text-xs font-semibold text-adriatic"
                  >
                    <option value="PAID">Saldato (PAID)</option>
                    <option value="PENDING">Da saldare (PENDING)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Check-in (1° giorno)
                  </label>
                  <input
                    type="date"
                    required
                    value={mStart}
                    onChange={(e) => setMStart(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-sand-border bg-white px-3 text-xs text-adriatic"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Check-out (Ultimo giorno)
                  </label>
                  <input
                    type="date"
                    required
                    min={mStart}
                    value={mEnd}
                    onChange={(e) => setMEnd(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-sand-border bg-white px-3 text-xs text-adriatic"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowManualForm(false)}
                  className="min-h-[44px] flex-1 rounded-xl border border-sand-border bg-white text-xs font-semibold text-slate-600"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[44px] flex-[2] inline-flex items-center justify-center gap-1.5 rounded-xl bg-adriatic text-xs font-bold text-white"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Registra Prenotazione"
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Complete Booking History (Past, Current, Future) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-adriatic">
                Storico Prenotazioni ({allBookings.length})
              </h3>
              <span className="text-[11px] text-slate-500">
                Passate, attuali e future
              </span>
            </div>

            {allBookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-sand-border bg-sand p-6 text-center text-xs text-slate-500">
                Nessuna prenotazione registrata per questa postazione.
              </div>
            ) : (
              <div className="space-y-3">
                {allBookings.map((bk) => {
                  const phase = classifyTimeline(bk.startDate, bk.endDate);
                  const isCancelled = bk.paymentStatus === "CANCELLED";

                  return (
                    <div
                      key={bk.id}
                      className={`rounded-2xl border p-4 space-y-3 ${
                        isCancelled
                          ? "border-slate-200 bg-slate-50 opacity-60"
                          : phase === "CURRENT"
                          ? "border-2 border-adriatic bg-adriatic-soft/30"
                          : "border-sand-border bg-sand/50"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                isCancelled
                                  ? "bg-slate-200 text-slate-600"
                                  : phase === "CURRENT"
                                  ? "bg-adriatic text-white"
                                  : phase === "FUTURE"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {isCancelled
                                ? "Annullata"
                                : phase === "CURRENT"
                                ? "In corso nella data"
                                : phase === "FUTURE"
                                ? "Futura"
                                : "Passata"}
                            </span>

                            {bk.kind === "SPLIT_STAY" && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 border border-umbrella-smart/40">
                                <Sparkles className="h-3 w-3 text-umbrella-smart" />
                                Split-Stay ({bk.segmentIndex}/{bk.segmentTotal} •{" "}
                                {bk.groupCode})
                              </span>
                            )}
                          </div>

                          <h4 className="mt-1.5 font-semibold text-sm text-adriatic">
                            {bk.customerName}
                          </h4>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-0.5">
                            <a
                              href={`tel:${bk.customerPhone}`}
                              className="inline-flex items-center gap-1 hover:text-adriatic font-medium"
                            >
                              <Phone className="h-3 w-3" />
                              {bk.customerPhone}
                            </a>
                            <span>• {bk.customerEmail}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="block text-base font-bold text-adriatic">
                            {formatEuro(bk.totalCents)}
                          </span>
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              bk.paymentStatus === "PAID"
                                ? "bg-emerald-100 text-umbrella-free"
                                : bk.paymentStatus === "PENDING"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {bk.paymentStatus === "PAID"
                              ? "Pagato"
                              : bk.paymentStatus === "PENDING"
                              ? "Da saldare"
                              : "Annullato"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs border-t border-sand-border pt-2.5 text-slate-600">
                        <span>
                          Periodo:{" "}
                          <strong className="text-adriatic">
                            {formatItalianDateShort(bk.startDate, true)} →{" "}
                            {formatItalianDateShort(bk.endDate, true)}
                          </strong>
                        </span>
                        <span>{bk.guests} ospiti</span>
                      </div>

                      {/* Per-Booking Quick Actions */}
                      {!isCancelled && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {bk.paymentStatus === "PENDING" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleBookingAction({
                                  bookingId: bk.id,
                                  action: "MARK_PAID",
                                })
                              }
                              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-umbrella-free px-3 py-1.5 text-xs font-bold text-white hover:brightness-105"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Segna come pagato
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setMovingBookingId((prev) =>
                                prev === bk.id ? null : bk.id
                              );
                              setTargetUmbrellaId("");
                            }}
                            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-sand-border bg-white px-3 py-1.5 text-xs font-semibold text-adriatic hover:border-adriatic"
                          >
                            <ArrowRightLeft className="h-3.5 w-3.5" />
                            Sposta ombrellone
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleBookingAction({
                                bookingId: bk.id,
                                action: "CANCEL",
                              })
                            }
                            className="min-h-[40px] inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Annulla
                          </button>
                        </div>
                      )}

                      {/* Move Umbrella Selector */}
                      {movingBookingId === bk.id && (
                        <div className="rounded-xl bg-white border border-adriatic/30 p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <select
                            value={targetUmbrellaId}
                            onChange={(e) => setTargetUmbrellaId(e.target.value)}
                            className="min-h-[42px] flex-1 rounded-xl border border-sand-border bg-sand px-3 text-xs font-semibold text-adriatic"
                          >
                            <option value="">
                              Seleziona nuova postazione...
                            </option>
                            {allUmbrellas
                              .filter(
                                (u) => u.id !== umbrella.id && !u.isBlocked
                              )
                              .map((u) => (
                                <option key={u.id} value={u.id}>
                                  {u.code} (#{u.number}) — Fila {u.row} (
                                  {formatEuro(u.baseRateCents)}/gg)
                                </option>
                              ))}
                          </select>
                          <button
                            type="button"
                            disabled={!targetUmbrellaId || busy}
                            onClick={() =>
                              handleBookingAction({
                                bookingId: bk.id,
                                action: "MOVE_UMBRELLA",
                                targetUmbrellaId,
                              })
                            }
                            className="min-h-[42px] rounded-xl bg-adriatic px-4 text-xs font-bold text-white disabled:opacity-40"
                          >
                            Conferma Spostamento
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.aside>
      </motion.div>
    </AnimatePresence>
  );
}
