"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Baby,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cookie,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShowerHead,
  Star,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import {
  ConsentScriptGate,
  useCookieConsent,
} from "@/components/gdpr/CookieConsentProvider";
import { contactInquirySchema } from "@/lib/validation";

const SERVICES = [
  {
    icon: UtensilsCrossed,
    title: "Ristorante & Sunset Bar",
    description:
      "Crudi dell'Adriatico, pescato del giorno, light lunch servito sotto l'ombrellone e aperitivi al tramonto.",
    tag: "Cucina di Mare",
  },
  {
    icon: ShowerHead,
    title: "Docce Calde Solari & Cabine",
    description:
      "Impianto eco-solare con docce calde illimitate, spogliatoi privati igienizzati e phon di cortesia.",
    tag: "Comfort & Igiene",
  },
  {
    icon: Wifi,
    title: "Wi-Fi Fibra su Tutta la Spiaggia",
    description:
      "Copertura mesh ad alta velocità fino alla prima fila per leggere, rilassarsi o lavorare vista mare.",
    tag: "Connettività Free",
  },
  {
    icon: Baby,
    title: "Area Kids & Nursery Ombreggiata",
    description:
      "Spazio giochi certificato su sabbia fine, fasciatoio attrezzato e animazione soft pomeridiana.",
    tag: "Famiglie",
  },
  {
    icon: Car,
    title: "Parcheggio Riservato Ombreggiato",
    description:
      "Posti auto numerati con teli frangisole a 40 metri dalla passerella principale e colonnina EV.",
    tag: "Accesso Rapido",
  },
];

const PRICING_TIERS = [
  {
    zone: "Fila 1 • Fronte Mare VIP",
    price: "€35",
    unit: "/ giorno",
    highlight: true,
    perks: [
      "1 Ombrellone King Size + 2 Lettini Maxi con cuscino",
      "Vista mare frontale senza ostacoli",
      "Cassaforte solare & tavolino in teak",
      "Ordini bar con consegna prioritaria all'ombrellone",
    ],
  },
  {
    zone: "Fila 2–3 • Centrale Standard",
    price: "€25",
    unit: "/ giorno",
    highlight: false,
    perks: [
      "1 Ombrellone Classico Adriatico + 2 Lettini reclinabili",
      "Posizione centrale tra mare e servizi",
      "Tavolino portaoggetti con gancio borse",
      "Accesso diretto alla passerella in legno",
    ],
  },
  {
    zone: "Fila 4–5 • Pineta & Relax",
    price: "€20",
    unit: "/ giorno",
    highlight: false,
    perks: [
      "1 Ombrellone Ampio Ventilato + 2 Lettini",
      "Distanziamento generoso e brezza ventilata",
      "Vicinanza immediata a Sunset Bar, docce e Area Kids",
      "La soluzione più amata per soggiorni di 2+ settimane",
    ],
  },
];

const REVIEWS = [
  {
    author: "fam. Contarini — Padova",
    rating: 5,
    stay: "Agosto • Prenotazione Ricerca Smart (A04 → A05)",
    quote:
      "Cercavamo una settimana piena a Ferragosto ed era tutto pieno ovunque. La Ricerca Smart ci ha proposto due ombrelloni adiacenti in prima fila con un solo cambio a metà settimana: lo staff ha spostato tutto per noi in due minuti!",
  },
  {
    author: "Lorenzo & Marta — Milano",
    rating: 5,
    stay: "Luglio • Fila 1 VIP (10 giorni)",
    quote:
      "Finalmente uno stabilimento con prezzi trasparenti online al centesimo, senza dover telefonare o attendere preventivi. Spiaggia curatissima, distanze ampie e spaghetti alle vongole memorabili.",
  },
  {
    author: "Elena Marchetti — Bologna",
    rating: 5,
    stay: "Giugno • Fila 3 Standard + Cabina",
    quote:
      "Prenotato da smartphone in meno di due minuti scegliendo l'ombrellone vicino alla passerella per il passeggino. Pulizia impeccabile dalla mattina al tramonto.",
  },
];

export function EditorialSections() {
  const { openPreferences } = useCookieConsent();
  const [reviewIdx, setReviewIdx] = useState(0);

  // Quick Contact Form State
  const [cName, setCName] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cMessage, setCMessage] = useState("");
  const [cPrivacy, setCPrivacy] = useState(false);
  const [cHoneypot, setCHoneypot] = useState("");
  const [cStatus, setCStatus] = useState<{
    type: "idle" | "sending" | "ok" | "err";
    msg?: string;
  }>({ type: "idle" });

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = contactInquirySchema.safeParse({
      name: cName,
      email: cEmail,
      phone: cPhone,
      message: cMessage,
      privacyAccepted: cPrivacy,
      websiteHoneypot: cHoneypot,
    });

    if (!check.success) {
      const first =
        Object.values(check.error.flatten().fieldErrors).flat()[0] ||
        "Controlla i campi inseriti.";
      setCStatus({ type: "err", msg: first });
      return;
    }

    setCStatus({ type: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cName,
          email: cEmail,
          phone: cPhone,
          message: cMessage,
          privacyAccepted: cPrivacy,
          websiteHoneypot: cHoneypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCStatus({
          type: "err",
          msg: data.error || "Impossibile inviare il messaggio.",
        });
        return;
      }
      setCStatus({
        type: "ok",
        msg: `Richiesta inviata (${data.referenceCode}). Ti risponderemo al più presto!`,
      });
      setCName("");
      setCEmail("");
      setCPhone("");
      setCMessage("");
      setCPrivacy(false);
    } catch {
      setCStatus({
        type: "err",
        msg: "Errore di connessione. Riprova o scrivici su WhatsApp.",
      });
    }
  };

  const currentReview = REVIEWS[reviewIdx];

  return (
    <>
      {/* 4. Servizi & Esperienza */}
      <section
        id="servizi"
        className="py-16 sm:py-20 border-t border-sand-border bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl"
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
              Ospitalità &amp; Comfort
            </span>
            <h2
              style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.75rem)" }}
              className="mt-2 font-serif text-adriatic leading-tight"
            >
              Un Beach Club pensato per farti dimenticare l&apos;orologio.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Spazi generosi tra un ombrellone e l&apos;altro, cucina espressa di
              mare e servizi curati ogni mattina prima dell&apos;alba.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((srv, i) => {
              const Icon = srv.icon;
              return (
                <motion.div
                  key={srv.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="group rounded-3xl border border-sand-border bg-sand p-6 hover:-translate-y-1 transition-transform shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-sand-border text-adriatic group-hover:bg-adriatic group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-terracotta border border-sand-border">
                      {srv.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-xl text-adriatic">
                    {srv.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {srv.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tariffe Trasparenti per Fila */}
      <section
        id="listino"
        className="py-16 sm:py-20 border-t border-sand-border bg-sand"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="text-center max-w-2xl mx-auto"
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
              Listino Ufficiale Trasparente
            </span>
            <h2
              style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.65rem)" }}
              className="mt-2 font-serif text-adriatic"
            >
              Tariffe chiare per ogni fila, sconti automatici sui soggiorni lunghi
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Weekend (Sab–Dom): <strong>+20%</strong> • Alta Stagione (Agosto):{" "}
              <strong>+30%</strong> • Soggiorni ≥ 7 giorni:{" "}
              <strong className="text-umbrella-free">-10%</strong> • Soggiorni ≥
              14 giorni: <strong className="text-umbrella-free">-15%</strong>
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PRICING_TIERS.map((tier, idx) => (
              <motion.div
                key={tier.zone}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className={`rounded-3xl border p-6 sm:p-8 flex flex-col justify-between ${
                  tier.highlight
                    ? "border-2 border-adriatic bg-white shadow-coastal-lg"
                    : "border-sand-border bg-white shadow-coastal"
                }`}
              >
                <div>
                  {tier.highlight && (
                    <span className="inline-block rounded-full bg-adriatic px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white mb-3">
                      Più Richiesta • Esperienza Fronte Mare
                    </span>
                  )}
                  <h3 className="font-serif text-xl text-adriatic">
                    {tier.zone}
                  </h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-adriatic">
                      {tier.price}
                    </span>
                    <span className="text-sm text-slate-500">{tier.unit}</span>
                  </div>

                  <ul className="mt-6 space-y-2.5 border-t border-sand-border pt-5">
                    {tier.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="h-4 w-4 text-umbrella-free shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#prenota"
                  className={`mt-7 min-h-[48px] w-full inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
                    tier.highlight
                      ? "bg-terracotta text-white hover:bg-terracotta-hover"
                      : "bg-sand text-adriatic border border-sand-border hover:bg-adriatic hover:text-white"
                  }`}
                >
                  Verifica disponibilità sulla mappa
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Social Proof Carousel */}
      <section
        id="recensioni"
        className="py-16 sm:py-20 border-t border-sand-border bg-white"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-sand px-3.5 py-1.5 border border-sand-border text-xs font-bold text-adriatic">
                <div className="flex items-center text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span>4.9 / 5 • Oltre 420 Ospiti Verificati</span>
              </div>
              <h2
                style={{ fontSize: "clamp(1.7rem, 3vw, 2.5rem)" }}
                className="mt-3 font-serif text-adriatic"
              >
                Chi sceglie Dario Padovani torna ogni estate
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Recensione precedente"
                onClick={() =>
                  setReviewIdx((i) => (i - 1 + REVIEWS.length) % REVIEWS.length)
                }
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-sand text-adriatic hover:bg-adriatic hover:text-white transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Recensione successiva"
                onClick={() => setReviewIdx((i) => (i + 1) % REVIEWS.length)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border bg-sand text-adriatic hover:bg-adriatic hover:text-white transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <motion.div
            key={reviewIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="mt-8 rounded-3xl border border-sand-border bg-sand p-6 sm:p-10 shadow-coastal"
          >
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(currentReview.rating)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <blockquote className="font-serif text-lg sm:text-2xl text-adriatic leading-relaxed">
              &ldquo;{currentReview.quote}&rdquo;
            </blockquote>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-sand-border pt-4 text-xs sm:text-sm">
              <strong className="text-adriatic">{currentReview.author}</strong>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 border border-sand-border">
                Soggiorno verificato • {currentReview.stay}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6. Contatti & Posizione */}
      <section
        id="contatti"
        className="py-16 sm:py-20 border-t border-sand-border bg-sand"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Direct Contact Details & GDPR-Gated Map */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
                  Dove Siamo &amp; Contatti Diretti
                </span>
                <h2
                  style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}
                  className="mt-2 font-serif text-adriatic"
                >
                  Stabilimento Balneare Dario Padovani
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Aperti tutti i giorni dalle 08:00 alle 20:30 (Sunset Bar fino
                  alle 23:30). Assistenza diretta in reception o su WhatsApp.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-sand-border bg-white p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <MapPin className="h-4 w-4 text-terracotta" />
                    Indirizzo
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-adriatic">
                    [INDIRIZZO_STABILIMENTO]
                  </p>
                </div>

                <a
                  href="https://wa.me/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 hover:bg-emerald-100/70 transition-colors block"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-umbrella-free">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Diretto
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-adriatic">
                    [NUMERO_WHATSAPP]
                  </p>
                </a>

                <a
                  href="tel:[TELEFONO]"
                  className="min-h-[48px] rounded-2xl border border-sand-border bg-white p-4 hover:border-adriatic transition-colors block"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Phone className="h-4 w-4 text-adriatic" />
                    Telefono Reception
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-adriatic">
                    [TELEFONO]
                  </p>
                </a>

                <a
                  href="mailto:[EMAIL_CONTATTO]"
                  className="min-h-[48px] rounded-2xl border border-sand-border bg-white p-4 hover:border-adriatic transition-colors block"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Mail className="h-4 w-4 text-adriatic" />
                    Email Informazioni
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-adriatic break-all">
                    [EMAIL_CONTATTO]
                  </p>
                </a>
              </div>

              {/* GDPR Preventive Third-Party Map Gate */}
              <ConsentScriptGate
                category="marketing"
                fallback={
                  <div className="rounded-2xl border border-sand-border bg-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold text-adriatic flex items-center gap-1.5">
                        <Cookie className="h-4 w-4 text-terracotta" />
                        Mappa Interattiva Esterna Bloccata (GDPR)
                      </span>
                      <p className="text-xs text-slate-500 mt-1">
                        Per tutelare la tua privacy non carichiamo mappe di
                        terze parti senza il tuo consenso ai cookie di
                        marketing.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openPreferences}
                      className="min-h-[44px] shrink-0 rounded-xl border border-adriatic px-4 py-2 text-xs font-semibold text-adriatic hover:bg-adriatic hover:text-white transition-colors"
                    >
                      Abilita nei Cookie
                    </button>
                  </div>
                }
              >
                <div className="rounded-2xl border border-sand-border bg-adriatic-soft/50 p-5 text-xs text-adriatic flex items-center justify-between">
                  <div>
                    <strong className="block text-sm">
                      Coordinate Spiaggia • [INDIRIZZO_STABILIMENTO]
                    </strong>
                    <span className="text-slate-600">
                      Consenso mappe esterne attivo — Accesso pedonale Lungomare
                      &amp; Parcheggio Nord
                    </span>
                  </div>
                  <MapPin className="h-6 w-6 text-terracotta shrink-0" />
                </div>
              </ConsentScriptGate>
            </div>

            {/* Validated Contact Form */}
            <div className="lg:col-span-6">
              <form
                onSubmit={handleContactSubmit}
                noValidate
                className="rounded-3xl border border-sand-border bg-white p-6 sm:p-8 shadow-coastal space-y-4"
              >
                <h3 className="font-serif text-2xl text-adriatic">
                  Richiedi informazioni o eventi privati
                </h3>

                {/* Honeypot */}
                <div
                  aria-hidden="true"
                  className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                >
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={cHoneypot}
                    onChange={(e) => setCHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="ct-name"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Nome e Cognome *
                    </label>
                    <input
                      id="ct-name"
                      type="text"
                      value={cName}
                      onChange={(e) => setCName(e.target.value)}
                      placeholder="Il tuo nome"
                      className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand/60 px-3.5 text-sm text-adriatic focus:border-adriatic focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ct-email"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Email *
                    </label>
                    <input
                      id="ct-email"
                      type="email"
                      value={cEmail}
                      onChange={(e) => setCEmail(e.target.value)}
                      placeholder="email@esempio.it"
                      className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand/60 px-3.5 text-sm text-adriatic focus:border-adriatic focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ct-message"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Messaggio *
                  </label>
                  <textarea
                    id="ct-message"
                    rows={3}
                    value={cMessage}
                    onChange={(e) => setCMessage(e.target.value)}
                    placeholder="Scrivici per abbonamenti stagionali, tavoli ristorante o richieste particolari..."
                    className="w-full rounded-xl border border-sand-border bg-sand/60 p-3.5 text-sm text-adriatic focus:border-adriatic focus:bg-white focus:outline-none"
                  />
                </div>

                <label className="min-h-[44px] flex items-start gap-3 cursor-pointer text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={cPrivacy}
                    onChange={(e) => setCPrivacy(e.target.checked)}
                    className="mt-0.5 h-5 w-5 rounded accent-adriatic shrink-0"
                  />
                  <span>
                    Acconsento al trattamento dei dati secondo la{" "}
                    <Link
                      href="/privacy-policy"
                      className="underline font-semibold text-adriatic"
                    >
                      Privacy Policy
                    </Link>{" "}
                    per ricevere risposta alla richiesta. *
                  </span>
                </label>

                {cStatus.type === "err" && (
                  <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-800">
                    {cStatus.msg}
                  </p>
                )}
                {cStatus.type === "ok" && (
                  <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-umbrella-free">
                    {cStatus.msg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={cStatus.type === "sending"}
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-adriatic px-5 py-3 text-sm font-semibold text-white hover:bg-adriatic-light transition-colors"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {cStatus.type === "sending"
                      ? "Invio in corso..."
                      : "Invia Messaggio"}
                  </span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="border-t border-sand-border bg-adriatic-dark text-sky-100/85 pb-24 lg:pb-12 pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between border-b border-white/10 pb-8">
            <div>
              <span className="font-serif text-2xl text-white block">
                Stabilimento Balneare Dario Padovani
              </span>
              <p className="text-xs text-sky-100/70 mt-1">
                [INDIRIZZO_STABILIMENTO] • P.IVA [PARTITA_IVA] • Tel. [TELEFONO]
                • [EMAIL_CONTATTO]
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <Link
                href="/privacy-policy"
                className="min-h-[44px] inline-flex items-center rounded-xl border border-white/15 px-3.5 hover:bg-white/10 text-white transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/cookie-policy"
                className="min-h-[44px] inline-flex items-center rounded-xl border border-white/15 px-3.5 hover:bg-white/10 text-white transition-colors"
              >
                Cookie Policy
              </Link>
              <button
                type="button"
                onClick={openPreferences}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-terracotta/70 bg-terracotta/15 px-3.5 text-white hover:bg-terracotta transition-colors"
              >
                <Cookie className="h-3.5 w-3.5" />
                <span>Gestisci preferenze cookie</span>
              </button>
              <Link
                href="/admin"
                className="min-h-[44px] inline-flex items-center rounded-xl border border-white/15 px-3.5 hover:bg-white/10 text-sky-200 transition-colors"
              >
                Area Admin
              </Link>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-sky-100/60">
            <span>
              © {new Date().getFullYear()} Stabilimento Balneare Dario Padovani.
              Tutti i diritti riservati.
            </span>
            <span>
              Prenotazione Online Protetta • Conformità GDPR UE 2016/679
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
