"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Footprints,
  Sparkles,
} from "lucide-react";
import { SplitStayProposal } from "@/types/beach";
import { formatItalianDateShort } from "@/lib/dates";
import { formatEuro } from "@/lib/pricing";

interface SplitStayBannerProps {
  proposals: SplitStayProposal[];
  activeProposalId: string | null;
  isAutoTriggered: boolean;
  onSelectProposal: (proposal: SplitStayProposal) => void;
}

export function SplitStayBanner({
  proposals,
  activeProposalId,
  isAutoTriggered,
  onSelectProposal,
}: SplitStayBannerProps) {
  if (proposals.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-2xl border-2 border-umbrella-smart/50 bg-gradient-to-br from-amber-50/90 via-white to-amber-50/50 p-4 sm:p-6 shadow-coastal"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-umbrella-smart px-3 py-1 text-xs font-bold text-white">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {isAutoTriggered
                ? "Ricerca Smart Attiva • Nessun singolo ombrellone libero tutto il periodo"
                : "Soluzioni Ricerca Smart (Split-Stay)"}
            </span>
          </div>
          <h3 className="mt-2 font-serif text-xl sm:text-2xl text-adriatic">
            Copertura 100% del soggiorno combinando postazioni vicine
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-2xl">
            Il nostro algoritmo ha analizzato la matrice di disponibilità
            trovando combinazioni ottimali con{" "}
            <strong>minimo numero di cambi</strong> e{" "}
            <strong>massima vicinanza fisica</strong> (evidenziate in{" "}
            <span className="font-semibold text-umbrella-smart">Ambra</span>{" "}
            sulla mappa). Prenoti tutto in un unico checkout con sconto
            multi-giorno incluso.
          </p>
        </div>
      </div>

      {/* Proposal Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {proposals.map((prop, index) => {
          const isSelected = prop.id === activeProposalId;
          return (
            <div
              key={prop.id}
              className={`rounded-xl border p-4 transition-colors flex flex-col justify-between gap-3 ${
                isSelected
                  ? "border-2 border-umbrella-smart bg-amber-50/80 shadow-xs"
                  : "border-sand-border bg-white hover:border-umbrella-smart/60"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {index === 0 && (
                      <span className="rounded-md bg-adriatic px-2 py-0.5 text-[11px] font-bold text-white">
                        Consigliata #1
                      </span>
                    )}
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                      {prop.changesCount === 1
                        ? "1 solo cambio"
                        : `${prop.changesCount} cambi`}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
                      <Footprints className="h-3 w-3 text-umbrella-smart" />
                      {prop.proximityLabel}
                    </span>
                  </div>
                  <span className="font-bold text-base text-adriatic shrink-0">
                    {formatEuro(prop.combinedPricing.totalCents)}
                  </span>
                </div>

                {/* Clear Step-by-Step Timeline */}
                <div className="mt-3 space-y-2 rounded-xl bg-sand p-3 border border-sand-border">
                  {prop.segments.map((seg, segIdx) => (
                    <div key={`${prop.id}-seg-${segIdx}`} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-umbrella-smart text-[11px] font-bold text-white">
                            {segIdx + 1}
                          </span>
                          <span className="font-medium text-slate-700">
                            Dal{" "}
                            <strong>
                              {formatItalianDateShort(seg.startDate)}
                            </strong>{" "}
                            al{" "}
                            <strong>
                              {formatItalianDateShort(seg.endDate)}
                            </strong>
                          </span>
                        </div>
                        <span className="rounded-md bg-white px-2 py-0.5 font-bold text-adriatic border border-sand-border">
                          Postazione #{seg.umbrella.number} ({seg.umbrella.code})
                        </span>
                      </div>
                      {segIdx < prop.segments.length - 1 && (
                        <div className="pl-6 flex items-center gap-1 text-[11px] font-semibold text-umbrella-smart">
                          <ArrowRight className="h-3 w-3" />
                          <span>
                            Cambio rapido su Fila{" "}
                            {prop.segments[segIdx + 1].umbrella.row} (
                            {prop.segments[segIdx + 1].umbrella.code})
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectProposal(prop)}
                className={`min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                  isSelected
                    ? "bg-umbrella-smart text-white"
                    : "border border-umbrella-smart text-amber-900 bg-amber-50 hover:bg-umbrella-smart hover:text-white"
                }`}
              >
                {isSelected ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Combinazione attiva nel riepilogo</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Seleziona questa combinazione</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
