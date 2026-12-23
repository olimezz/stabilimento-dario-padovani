"use client";

import Link from "next/link";
import { ArrowLeft, Cookie, SlidersHorizontal } from "lucide-react";
import { useCookieConsent } from "@/components/gdpr/CookieConsentProvider";

export default function CookiePolicyPage() {
  const { preferences, openPreferences } = useCookieConsent();

  return (
    <main className="min-h-screen bg-sand py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-adriatic hover:text-terracotta transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Torna alla mappa e prenotazione
        </Link>

        <article className="rounded-3xl border border-sand-border bg-white p-6 sm:p-10 shadow-coastal space-y-6">
          <div className="border-b border-sand-border pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-adriatic-soft px-3 py-1 text-xs font-semibold text-adriatic mb-3">
                <Cookie className="h-3.5 w-3.5" />
                Linee Guida Garante Privacy UE / Italia
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-adriatic">
                Cookie Policy
              </h1>
            </div>
            <button
              type="button"
              onClick={openPreferences}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-adriatic text-white text-sm font-semibold hover:bg-adriatic-light transition-colors inline-flex items-center gap-2 shrink-0"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Modifica consenso ora
            </button>
          </div>

          <div className="rounded-2xl border border-sand-border bg-sand p-4 text-xs sm:text-sm text-slate-700">
            <strong>Stato attuale del tuo consenso:</strong>{" "}
            {preferences ? (
              <span>
                Tecnici: <strong>Attivi</strong> • Analitici:{" "}
                <strong>{preferences.analytics ? "Accettati" : "Rifiutati"}</strong>{" "}
                • Marketing:{" "}
                <strong>{preferences.marketing ? "Accettati" : "Rifiutati"}</strong>
              </span>
            ) : (
              <span>Nessuna preferenza ancora espressa (terze parti bloccate).</span>
            )}
          </div>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-serif text-xl text-adriatic">
              1. Cosa sono i Cookie e Strumenti Analoghi
            </h2>
            <p>
              Il sito web dello{" "}
              <strong>Stabilimento Balneare Dario Padovani</strong> (Titolare:{" "}
              <code>[RAGIONE_SOCIALE_TITOLARE]</code>,{" "}
              <strong>Viale Aldo Moro 135, 65015 Montesilvano (PE)</strong>) utilizza cookie tecnici e
              storage locale strettamente necessari all&apos;erogazione del
              servizio di prenotazione ombrelloni e, esclusivamente previo
              consenso esplicito dell&apos;utente, eventuali script analitici o di
              terze parti.
            </p>
          </section>

          <section className="space-y-3 text-sm text-slate-700">
            <h2 className="font-serif text-xl text-adriatic">
              2. Elenco Tecnologie Utilizzate
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-sand-border">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-sand text-adriatic font-semibold border-b border-sand-border">
                  <tr>
                    <th className="p-3">Nome</th>
                    <th className="p-3">Categoria</th>
                    <th className="p-3">Finalità</th>
                    <th className="p-3">Durata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border">
                  <tr>
                    <td className="p-3 font-mono text-xs">
                      dp_gdpr_cookie_consent_v1
                    </td>
                    <td className="p-3">Tecnico (LocalStorage)</td>
                    <td className="p-3">
                      Memorizza la prova del consenso o rifiuto cookie
                    </td>
                    <td className="p-3">6 mesi</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-mono text-xs">dp_admin_session</td>
                    <td className="p-3">Tecnico (HttpOnly Cookie)</td>
                    <td className="p-3">
                      Autenticazione sicura area riservata gestionale
                    </td>
                    <td className="p-3">8 ore (sessione)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-mono text-xs">
                      _ga / Analytics (opzionale)
                    </td>
                    <td className="p-3">Analitico (Bloccato)</td>
                    <td className="p-3">
                      Statistiche aggregate visite — caricato solo dopo opt-in
                    </td>
                    <td className="p-3">13 mesi</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-mono text-xs">
                      Mappe Esterne / Pixel (opzionale)
                    </td>
                    <td className="p-3">Marketing (Bloccato)</td>
                    <td className="p-3">
                      Embed mappe terze parti — caricato solo dopo opt-in
                    </td>
                    <td className="p-3">Sessione / 6 mesi</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-serif text-xl text-adriatic">
              3. Revoca del Consenso
            </h2>
            <p>
              Puoi modificare o revocare il consenso in qualsiasi momento
              cliccando sul pulsante{" "}
              <strong>&ldquo;Gestisci preferenze cookie&rdquo;</strong> sempre
              presente nel footer di tutte le pagine del sito, oppure tramite le
              impostazioni del tuo browser.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
