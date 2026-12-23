import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export const metadata = {
  title: "Informativa sulla Privacy (GDPR) | Stabilimento Balneare Dario Padovani",
};

export default function PrivacyPolicyPage() {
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
          <div className="border-b border-sand-border pb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-adriatic-soft px-3 py-1 text-xs font-semibold text-adriatic mb-3">
              <Shield className="h-3.5 w-3.5" />
              Art. 13 Regolamento UE 2016/679 (GDPR)
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-adriatic">
              Informativa sul Trattamento dei Dati Personali
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Ultimo aggiornamento: Stagione Balneare — Documento predisposto per il Titolare del Trattamento
            </p>
          </div>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-serif text-xl text-adriatic">
              1. Titolare del Trattamento
            </h2>
            <p>
              Il Titolare del Trattamento dei dati personali è{" "}
              <strong>Stabilimento Balneare Dario Padovani</strong> (Ragione Sociale:{" "}
              <code>[RAGIONE_SOCIALE_TITOLARE]</code>), con sede operativa in{" "}
              <strong>Viale Aldo Moro 135, 65015 Montesilvano (PE)</strong>, P.IVA{" "}
              <code>[PARTITA_IVA]</code>, contattabile all&apos;indirizzo email{" "}
              <strong>info@dariopadovani.it</strong>, PEC{" "}
              <code>[PEC_TITOLARE]</code> e telefono{" "}
              <strong>+39 375 740 7689</strong>.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-serif text-xl text-adriatic">
              2. Tipologie di Dati Raccolti
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Dati identificativi e di contatto:</strong> nome, cognome,
                indirizzo email, recapito telefonico forniti volontariamente in
                fase di prenotazione ombrellone o richiesta informazioni.
              </li>
              <li>
                <strong>Dati relativi al soggiorno balneare:</strong> date di
                check-in e check-out, postazioni selezionate (singole o
                combinazione Ricerca Smart Split-Stay), servizi extra e note.
              </li>
              <li>
                <strong>Dati tecnici di sicurezza:</strong> indirizzo IP
                temporaneo per prevenzione abusi (rate limiting) e log tecnici di
                sessione.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-serif text-xl text-adriatic">
              3. Finalità e Base Giuridica del Trattamento
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Gestione prenotazioni ed esecuzione precontrattuale/contrattuale (Art. 6.1.b GDPR):</strong>{" "}
                verifica disponibilità, assegnazione postazioni in spiaggia,
                invio riepilogo e assistenza clienti.
              </li>
              <li>
                <strong>Adempimenti fiscali e normativi (Art. 6.1.c GDPR):</strong>{" "}
                fatturazione, contabilità e obblighi di pubblica sicurezza ove
                applicabili.
              </li>
              <li>
                <strong>Sicurezza informatica e prevenzione frodi/spam (Art. 6.1.f GDPR):</strong>{" "}
                legittimo interesse del Titolare tramite filtri anti-bot e rate
                limiting.
              </li>
              <li>
                <strong>Analisi statistiche e marketing (Art. 6.1.a GDPR):</strong>{" "}
                esclusivamente previo consenso libero ed esplicito espresso
                tramite il banner cookie.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-serif text-xl text-adriatic">
              4. Periodo di Conservazione
            </h2>
            <p>
              I dati relativi alle prenotazioni sono conservati per il tempo
              necessario all&apos;erogazione del servizio stagionale e per i
              successivi 10 anni limitatamente alla documentazione fiscale e
              contabile prevista dalla normativa italiana. Le richieste inviate
              tramite modulo contatti vengono cancellate entro 12 mesi.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="font-serif text-xl text-adriatic">
              5. Diritti dell&apos;Interessato (Artt. 15–22 GDPR)
            </h2>
            <p>
              In qualsiasi momento puoi esercitare i diritti di accesso,
              rettifica, cancellazione, limitazione, opposizione e portabilità
              scrivendo a <strong>info@dariopadovani.it</strong>, nonché proporre reclamo
              all&apos;Autorità Garante per la Protezione dei Dati Personali (
              <code>www.garanteprivacy.it</code>).
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
