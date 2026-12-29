/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cookie,
  Crown,
  Handshake,
  HelpCircle,
  LifeBuoy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShowerHead,
  Smile,
  Star,
  Sun,
  Umbrella,
  UtensilsCrossed,
} from "lucide-react";
import {
  ConsentScriptGate,
  useCookieConsent,
} from "@/components/gdpr/CookieConsentProvider";
import { contactInquirySchema } from "@/lib/validation";

const QUICK_SERVICES = [
  {
    num: "01",
    icon: Umbrella,
    title: "SPIAGGIA ATTREZZATA",
    description: "Assistenza spiaggia a tuo servizio e lettini confortevoli",
  },
  {
    num: "02",
    icon: Smile,
    title: "BAMBINI FELICI",
    description: "Area giochi, animazione e tanto divertimento",
  },
  {
    num: "03",
    icon: ShowerHead,
    title: "SERVIZI TOP",
    description: "Docce calde, cabine e area relax",
  },
  {
    num: "04",
    icon: UtensilsCrossed,
    title: "BAR E RISTORAZIONE",
    description: "Colazioni, snack e aperitivi fronte mare",
  },
  {
    num: "05",
    icon: LifeBuoy,
    title: "SICUREZZA SEMPRE",
    description: "Bagnini qualificati e primo soccorso",
  },
];

const BENTO_EXPERIENCES = [
  {
    title: "IL NOSTRO LIDO",
    subtitle: "Scopri gli spazi e l'atmosfera",
    detail:
      "File ampie e ordinate, sabbia dorata curata ogni alba e accoglienza familiare dal 1972 sul lungomare di Montesilvano.",
    badge: "Dal 1972 • Montesilvano",
    image: "/images/card-lido.png",
    spanClass: "lg:col-span-7",
  },
  {
    title: "PER I PIÙ PICCOLI",
    subtitle: "Divertimento e sicurezza sempre garantiti",
    detail:
      "Fondale basso ideale per i bimbi, area giochi dedicata sulla sabbia e animazione coinvolgente.",
    badge: "Famiglie & Bimbi",
    image: "/images/card-kids.png",
    spanClass: "lg:col-span-5",
  },
  {
    title: "BAR & FOOD",
    subtitle: "Gusta il meglio direttamente in spiaggia",
    detail:
      "Dalla colazione vista mare ai pranzi leggeri, fino agli aperitivi al tramonto con i piedi nella sabbia.",
    badge: "Colazioni • Pranzi • Spritz",
    image: "/images/card-food.png",
    spanClass: "lg:col-span-5",
  },
  {
    title: "ATTIVITÀ",
    subtitle: "Sport, corsi e tanto divertimento",
    detail:
      "Risveglio muscolare, pilates e ginnastica posturale in riva al mare (in collaborazione con Palestra Zenit), musica ed eventi estivi.",
    badge: "Benessere & Sport in Riva",
    image: "/images/card-activities.png",
    spanClass: "lg:col-span-7",
  },
];

const PRICING_TIERS = [
  {
    zone: "Fila 1 • Fronte Mare VIP",
    subtitle: "L'orizzonte dell'Adriatico senza alcun ostacolo",
    price: "€35",
    unit: "/ giorno",
    highlight: true,
    perks: [
      "1 Ombrellone King Size + 2 Lettini Maxi con cuscino",
      "Vista mare frontale a pochi passi dalla battigia",
      "Cassaforte solare & tavolino di cortesia in teak",
      "Servizio Bar & Food con consegna prioritaria",
    ],
  },
  {
    zone: "Fila 2–3 • Centrale Standard",
    subtitle: "Il perfetto equilibrio tra riva e servizi",
    price: "€25",
    unit: "/ giorno",
    highlight: false,
    perks: [
      "1 Ombrellone Classico Adriatico + 2 Lettini reclinabili",
      "Posizione centrale comodissima per tutta la famiglia",
      "Tavolino portaoggetti con gancio borse",
      "Accesso immediato alla passerella centrale in legno",
    ],
  },
  {
    zone: "Fila 4–5 • Pineta & Relax",
    subtitle: "Tranquillità, brezza e vicinanza all'Area Giochi",
    price: "€20",
    unit: "/ giorno",
    highlight: false,
    perks: [
      "1 Ombrellone Ampio Ventilato + 2 Lettini prendisole",
      "Spazi generosi e atmosfera rilassata",
      "A due passi da Bar & Food, docce calde e Area Kids",
      "Ideale per soggiorni lunghi di 1 o 2 settimane (-10% / -15%)",
    ],
  },
];

// Official reviews verbatim from newdariopadovani.com
const REVIEWS = [
  {
    author: "Marco T.",
    rating: 5,
    stay: "Recensione Google • Famiglia",
    quote:
      "Atmosfera familiare fantastica, ci sentiamo a casa da anni! Ideale per i bambini con sabbia fine e fondale basso.",
  },
  {
    author: "Laura R.",
    rating: 5,
    stay: "Recensione Google • Ospite Abituale",
    quote:
      "Ottimo stabilimento! Struttura pulita, bagnini attenti e ristorazione ottima, ci torniamo ogni estate.",
  },
  {
    author: "Francesca M.",
    rating: 5,
    stay: "Recensione Google • Servizi & Bar",
    quote:
      "Servizi top: docce calde e cabine sempre pulite. E gli aperitivi fronte mare sono stupendi!",
  },
  {
    author: "Alessandro B.",
    rating: 5,
    stay: "Recensione Google • Montesilvano",
    quote:
      "Cortesia, cura nei dettagli e ambiente rilassante. Una sicurezza a Montesilvano.",
  },
  {
    author: "Giuseppe S.",
    rating: 4,
    stay: "Recensione Google • Famiglia",
    quote:
      "Perfetto per le famiglie. L'area giochi e l'animazione tengono impegnati i bambini mentre noi ci rilassiamo. Dario e Adriana sono gentilissimi.",
  },
];

const FAQS = [
  {
    q: "Cos'è la Ricerca Smart (Split-Stay) quando la spiaggia sembra al completo?",
    a: "Nelle settimane centrali d'estate (come Ferragosto) è raro trovare un singolo ombrellone libero per 7 o 14 giorni consecutivi. Il nostro algoritmo Ricerca Smart combina automaticamente 2 postazioni vicine o adiacenti sulla stessa fila (con un solo cambio a metà soggiorno assistito dal nostro staff) garantendoti il 100% delle giornate e mantenendo lo sconto multi-giorno!",
  },
  {
    q: "Cosa è sempre incluso nella prenotazione di ogni ombrellone?",
    a: "Ogni postazione include sempre 1 ombrellone numerato riservato e 2 lettini prendisole reclinabili (King Size con cuscino in Fila 1 VIP), oltre all'utilizzo dell'area giochi bimbi, Wi-Fi in spiaggia, assistenza bagnini e servizi igienici.",
  },
  {
    q: "Come vengono applicati gli sconti per soggiorni settimanali o bisettimanali?",
    a: "Il motore di calcolo applica automaticamente il -10% su tutte le prenotazioni da 7 a 13 giornate e il -15% da 14 giornate in su, anche quando prenoti tramite una combinazione Ricerca Smart Split-Stay.",
  },
  {
    q: "Posso aggiungere cabina privata, lettino extra o parcheggio?",
    a: "Certamente! Nel pannello Beach Pass accanto alla mappa puoi aggiungere con un tocco fino a 2 lettini extra (€8/gg), sedie regista (€5/gg), cabina spogliatoio privata (€12/gg) e posto auto riservato ombreggiato (€10/gg).",
  },
  {
    q: "Dove si trova lo stabilimento e quali sono i contatti rapidi?",
    a: "Siamo sul lungomare di Montesilvano (PE) in Viale Aldo Moro 135. Per qualsiasi esigenza immediata puoi scriverci su WhatsApp o chiamarci al +39 375 740 7689.",
  },
];

function WaveAccent() {
  return (
    <svg
      aria-hidden="true"
      width="44"
      height="16"
      viewBox="0 0 44 16"
      className="inline-block shrink-0"
    >
      <path
        d="M2,8 Q7,1 12,8 T22,8 T32,8 T42,8"
        fill="none"
        stroke="#0077B6"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EditorialSections() {
  const { openPreferences } = useCookieConsent();
  const [reviewStartIdx, setReviewStartIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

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

  // Compute 3 visible reviews on desktop starting from reviewStartIdx
  const visibleReviews = [0, 1, 2].map(
    (offset) => REVIEWS[(reviewStartIdx + offset) % REVIEWS.length]
  );

  return (
    <>
      {/* 1. Signature 5 Value Pillars */}
      <section
        id="servizi"
        className="scroll-mt-24 py-14 sm:py-20 border-t border-sand-border bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {QUICK_SERVICES.map((srv, idx) => {
              const Icon = srv.icon;
              return (
                <motion.div
                  key={srv.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="group relative overflow-hidden rounded-[26px] border border-sand-border bg-sand/75 p-5 hover:bg-white hover:shadow-coastal hover:-translate-y-1 transition-all"
                >
                  <span className="pointer-events-none absolute top-3 right-4 font-serif text-3xl font-extrabold text-adriatic/8 select-none">
                    {srv.num}
                  </span>
                  <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-white border border-sand-border text-adriatic-light transition-colors group-hover:bg-adriatic group-hover:text-terracotta shadow-2xs">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif text-sm font-extrabold tracking-wide text-adriatic">
                    {srv.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#666666] leading-relaxed">
                    {srv.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. "Vivi il mare, ogni giorno." — Asymmetric Editorial Photo Bento Grid */}
      <section className="py-16 sm:py-24 border-t border-sand-border bg-sand">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="text-center max-w-2xl mx-auto"
          >
            <span className="inline-block rounded-full bg-white border border-sand-border px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-adriatic-light mb-3 shadow-2xs">
              L&apos;Esperienza Dario Padovani
            </span>
            <h2
              style={{ fontSize: "clamp(2.4rem, 4.8vw, 3.6rem)" }}
              className="font-cursive font-bold text-adriatic flex flex-wrap items-center justify-center gap-3 leading-none"
            >
              <Sun className="h-8 w-8 text-terracotta shrink-0" />
              <span>Vivi il mare, ogni giorno.</span>
              <WaveAccent />
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#666666]">
              Tanti servizi pensati per farti vivere un&apos;estate
              indimenticabile, dalla mattina all&apos;aperitivo al tramonto.
            </p>
          </motion.div>

          {/* Asymmetric Bento Grid with Official Photography */}
          <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {BENTO_EXPERIENCES.map((card, i) => (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.42, delay: i * 0.06 }}
                className={`${card.spanClass} group relative min-h-[300px] sm:min-h-[340px] overflow-hidden rounded-[32px] bg-adriatic shadow-coastal-lg`}
              >
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                {/* Cinematic Multi-stop Dark Gradient Vignette */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#041E3A]/92 via-[#062C54]/40 to-black/10"
                />

                <div className="relative z-10 flex h-full min-h-[300px] sm:min-h-[340px] flex-col justify-between p-6 sm:p-8 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/30 bg-white/18 backdrop-blur-md px-3.5 py-1 text-xs font-bold text-white">
                      {card.badge}
                    </span>
                    <a
                      href="#prenota"
                      aria-label={`Prenota ora — ${card.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white transition-all group-hover:bg-terracotta group-hover:text-adriatic"
                    >
                      <ArrowUpRight className="h-5 w-5" />
                    </a>
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-terracotta block">
                      {card.subtitle}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                      {card.title}
                    </h3>
                    <p className="mt-2 max-w-lg text-xs sm:text-sm text-sky-100/95 leading-relaxed">
                      {card.detail}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Luxury Tiered Pricing Section (#listino) */}
      <section
        id="listino"
        className="scroll-mt-24 py-16 sm:py-24 border-t border-sand-border bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="text-center max-w-2xl mx-auto"
          >
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-adriatic-light">
              Listino Ufficiale Trasparente
            </span>
            <h2
              style={{ fontSize: "clamp(1.85rem, 3.4vw, 2.75rem)" }}
              className="mt-2 font-serif font-extrabold text-adriatic tracking-tight"
            >
              Tariffe chiare per ogni fila, zero sorprese al checkout
            </h2>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-sand border border-sand-border px-3.5 py-1.5 text-adriatic">
                Weekend (Sab–Dom): +20%
              </span>
              <span className="rounded-full bg-sand border border-sand-border px-3.5 py-1.5 text-adriatic">
                Agosto Alta Stagione: +30%
              </span>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-umbrella-free">
                Da 7 giorni: -10%
              </span>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-umbrella-free">
                Da 14 giorni: -15%
              </span>
            </div>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            {PRICING_TIERS.map((tier, idx) => (
              <motion.div
                key={tier.zone}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className={`relative rounded-[32px] p-7 sm:p-8 flex flex-col justify-between transition-transform hover:-translate-y-1 ${
                  tier.highlight
                    ? "bg-gradient-to-b from-adriatic via-[#08427E] to-[#062E5B] text-white shadow-[0_24px_60px_-15px_rgba(10,79,150,0.45)] ring-4 ring-terracotta/50"
                    : "border border-sand-border bg-sand/60 text-[#333333] shadow-coastal"
                }`}
              >
                <div>
                  {tier.highlight ? (
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-adriatic mb-4">
                      <Crown className="h-3.5 w-3.5" />
                      Più Richiesta • Fronte Mare
                    </div>
                  ) : (
                    <span className="inline-block rounded-full bg-white border border-sand-border px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-adriatic-light mb-4">
                      Postazione Completa
                    </span>
                  )}

                  <h3
                    className={`font-serif text-xl sm:text-2xl font-extrabold ${
                      tier.highlight ? "text-white" : "text-adriatic"
                    }`}
                  >
                    {tier.zone}
                  </h3>
                  <p
                    className={`mt-1 text-xs ${
                      tier.highlight ? "text-sky-100/85" : "text-[#666666]"
                    }`}
                  >
                    {tier.subtitle}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1.5 tabular-nums">
                    <span
                      className={`font-serif text-4xl sm:text-5xl font-extrabold ${
                        tier.highlight ? "text-terracotta" : "text-adriatic"
                      }`}
                    >
                      {tier.price}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        tier.highlight ? "text-sky-100" : "text-[#666666]"
                      }`}
                    >
                      {tier.unit}
                    </span>
                  </div>

                  <ul
                    className={`mt-6 space-y-3 border-t pt-6 ${
                      tier.highlight ? "border-white/15" : "border-sand-border"
                    }`}
                  >
                    {tier.perks.map((perk) => (
                      <li
                        key={perk}
                        className={`flex items-start gap-2.5 text-sm ${
                          tier.highlight ? "text-sky-50" : "text-[#333333]"
                        }`}
                      >
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            tier.highlight
                              ? "text-terracotta"
                              : "text-umbrella-free"
                          }`}
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#prenota"
                  className={`mt-8 min-h-[50px] w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold uppercase tracking-wide transition-all ${
                    tier.highlight
                      ? "bg-terracotta text-adriatic hover:bg-terracotta-hover shadow-lg"
                      : "bg-white text-adriatic border-2 border-adriatic/20 hover:bg-adriatic hover:text-white"
                  }`}
                >
                  <span>Scegli sulla mappa</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Blue Gradient WhatsApp Concierge Banner + Partnerships */}
      <section
        style={{
          background: "linear-gradient(135deg, #0A4F96 0%, #0077B6 100%)",
        }}
        className="relative overflow-hidden py-16 sm:py-20 text-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5 max-w-xl">
              <img
                src="/images/logo.png"
                alt="Dario Padovani"
                loading="lazy"
                className="h-20 w-20 rounded-full object-cover bg-white p-1 shadow-xl ring-4 ring-white/25 shrink-0"
              />
              <div>
                <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-terracotta mb-2">
                  Assistenza Diretta in Spiaggia
                </span>
                <h2
                  style={{ fontSize: "clamp(1.9rem, 3.6vw, 2.8rem)" }}
                  className="font-serif font-extrabold text-white leading-tight"
                >
                  Qui è tutto più semplice.
                </h2>
                <p className="mt-2 text-base sm:text-lg text-sky-100">
                  Tu rilassati, al resto pensiamo noi! Scrivici per stagionali,
                  eventi in riva al mare o esigenze per i tuoi bimbi.
                </p>
              </div>
            </div>

            <div className="w-full max-w-md rounded-[30px] bg-white p-6 sm:p-8 text-center text-adriatic shadow-coastal-lg">
              <div className="flex items-center justify-center gap-3.5 mb-5">
                <span className="flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366]">
                  <MessageCircle className="h-7 w-7" />
                </span>
                <div className="text-left">
                  <span className="block text-xs font-semibold text-[#666666]">
                    Hai domande?
                  </span>
                  <h3 className="font-serif text-xl font-extrabold text-adriatic">
                    Scrivici su WhatsApp!
                  </h3>
                </div>
              </div>
              <a
                href="https://wa.me/393757407689"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[50px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-adriatic hover:bg-terracotta-hover transition-colors shadow-xs"
              >
                <span>Chatta con noi • 375 740 7689</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Partnership Strip */}
      <section className="py-12 bg-sand border-b border-sand-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[30px] border border-sand-border bg-white p-6 sm:p-9 shadow-coastal flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-adriatic-light mb-1.5">
                <Handshake className="h-4 w-4" />
                <span>Collaborazioni &amp; Territorio</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-adriatic">
                Le Nostre Partnership
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#666666]">
                Collaboriamo con le migliori realtà locali — tra cui la{" "}
                <strong className="text-adriatic">Palestra Zenit</strong> per
                sessioni gratuite di pilates, benessere e ginnastica posturale
                in riva al mare — per offrirti vantaggi esclusivi.
              </p>
            </div>
            <a
              href="#contatti"
              className="min-h-[48px] shrink-0 inline-flex items-center gap-2 rounded-full border-2 border-adriatic px-6 py-3 text-xs sm:text-sm font-extrabold uppercase tracking-wide text-adriatic hover:bg-adriatic hover:text-white transition-colors"
            >
              <span>Richiedi il programma</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 5. Social Proof Multi-Card Wall (#recensioni) */}
      <section
        id="recensioni"
        className="scroll-mt-24 py-16 sm:py-24 bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-sand px-4 py-1.5 border border-sand-border text-xs font-extrabold text-adriatic">
                <div className="flex items-center text-terracotta">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span>4.9 / 5 su Google • Oltre 420 Famiglie Soddisfatte</span>
              </div>
              <h2
                style={{ fontSize: "clamp(1.8rem, 3.3vw, 2.65rem)" }}
                className="mt-3 font-serif font-extrabold text-adriatic tracking-tight"
              >
                Chi ci sceglie si sente a casa ogni estate
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Scorri recensioni indietro"
                onClick={() =>
                  setReviewStartIdx(
                    (i) => (i - 1 + REVIEWS.length) % REVIEWS.length
                  )
                }
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-sand-border bg-sand text-adriatic hover:bg-adriatic hover:text-white transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Scorri recensioni avanti"
                onClick={() =>
                  setReviewStartIdx((i) => (i + 1) % REVIEWS.length)
                }
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-sand-border bg-sand text-adriatic hover:bg-adriatic hover:text-white transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* 3-Card Visible Grid on Desktop, 1 Primary + Stack on Mobile */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {visibleReviews.map((rev, idx) => (
              <motion.div
                key={`${rev.author}-${reviewStartIdx}-${idx}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                className="rounded-[28px] border border-sand-border bg-sand/70 p-6 sm:p-7 shadow-coastal flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1 text-terracotta">
                      {[...Array(5)].map((_, sIdx) => (
                        <Star
                          key={sIdx}
                          className={`h-4 w-4 ${
                            sIdx < rev.rating
                              ? "fill-current"
                              : "text-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-adriatic-light border border-sand-border">
                      Google
                    </span>
                  </div>
                  <blockquote className="text-sm sm:text-base text-[#333333] leading-relaxed italic">
                    &ldquo;{rev.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-sand-border pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-adriatic text-xs font-extrabold text-white">
                    {rev.author.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <strong className="block text-sm font-bold text-adriatic truncate">
                      {rev.author}
                    </strong>
                    <span className="block text-[11px] text-[#666666] truncate">
                      {rev.stay}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Objection-Handling FAQ Accordion (#faq) */}
      <section
        id="faq"
        className="scroll-mt-24 py-16 sm:py-20 border-t border-sand-border bg-sand"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-adriatic-light">
              <HelpCircle className="h-4 w-4" />
              Domande Frequenti
            </span>
            <h2
              style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.5rem)" }}
              className="mt-2 font-serif font-extrabold text-adriatic"
            >
              Tutto quello che c&apos;è da sapere prima di prenotare
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-sand-border bg-white shadow-2xs overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="min-h-[56px] w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-sand/50 transition-colors"
                  >
                    <span className="font-serif text-sm sm:text-base font-bold text-adriatic">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-adriatic-light transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#666666] leading-relaxed border-t border-sand-border/60">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Dove Siamo & Contatti */}
      <section
        id="contatti"
        className="scroll-mt-24 py-16 sm:py-24 border-t border-sand-border bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2
              style={{ fontSize: "clamp(2.4rem, 4.6vw, 3.5rem)" }}
              className="font-cursive font-bold text-adriatic flex flex-wrap items-center justify-center gap-3 leading-none"
            >
              <MapPin className="h-8 w-8 text-terracotta shrink-0" />
              <span>Dove siamo</span>
              <WaveAccent />
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#666666]">
              Viale Aldo Moro 135, 65015 Montesilvano (PE) — Riviera Adriatica
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Direct Contact Details & GDPR-Gated Real Google Map */}
            <div className="lg:col-span-6 space-y-5">
              <div className="rounded-[28px] border border-sand-border bg-sand/70 p-6 shadow-coastal space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl font-extrabold text-adriatic">
                      Stabilimento Balneare Dario Padovani
                    </h3>
                    <p className="text-sm text-[#666666] mt-0.5">
                      Viale Aldo Moro 135, 65015 Montesilvano (PE)
                    </p>
                  </div>
                  <a
                    href="https://share.google/BF7EHlY3iudDtBhlr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-adriatic-light border border-sand-border hover:bg-adriatic-light hover:text-white transition-colors"
                  >
                    <span>Come raggiungerci</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <a
                    href="https://wa.me/393757407689"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[52px] rounded-2xl border border-[#25D366]/40 bg-white p-3.5 hover:border-[#25D366] transition-colors block shadow-2xs"
                  >
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                      <MessageCircle className="h-4 w-4 text-[#25D366]" />
                      WhatsApp Diretto
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-adriatic tabular-nums">
                      +39 375 740 7689
                    </p>
                  </a>

                  <a
                    href="tel:+393757407689"
                    className="min-h-[52px] rounded-2xl border border-sand-border bg-white p-3.5 hover:border-adriatic-light transition-colors block shadow-2xs"
                  >
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-adriatic-light">
                      <Phone className="h-4 w-4" />
                      Telefono
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-adriatic tabular-nums">
                      +39 375 740 7689
                    </p>
                  </a>

                  <a
                    href="mailto:info@dariopadovani.it"
                    className="min-h-[52px] sm:col-span-2 rounded-2xl border border-sand-border bg-white p-3.5 hover:border-adriatic-light transition-colors block shadow-2xs"
                  >
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-adriatic-light">
                      <Mail className="h-4 w-4" />
                      Email Ufficiale
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-adriatic">
                      info@dariopadovani.it
                    </p>
                  </a>
                </div>
              </div>

              {/* GDPR Preventive Third-Party Map Gate */}
              <div className="overflow-hidden rounded-[28px] border border-sand-border bg-sand shadow-coastal">
                <ConsentScriptGate
                  category="marketing"
                  fallback={
                    <div className="min-h-[250px] p-6 flex flex-col items-center justify-center text-center gap-3">
                      <Cookie className="h-9 w-9 text-adriatic-light" />
                      <div>
                        <span className="text-sm font-bold text-adriatic block">
                          Accetta i cookie di Marketing per visualizzare la
                          mappa interattiva
                        </span>
                        <p className="text-xs text-[#666666] mt-1 max-w-sm">
                          Viale Aldo Moro 135, 65015 Montesilvano (PE) — Le
                          mappe Google restano bloccate fino al tuo consenso
                          esplicito.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={openPreferences}
                        className="min-h-[44px] rounded-full bg-terracotta px-5 py-2.5 text-xs font-extrabold uppercase tracking-wide text-adriatic hover:bg-terracotta-hover transition-colors"
                      >
                        Gestisci Cookie
                      </button>
                    </div>
                  }
                >
                  <iframe
                    title="Mappa Stabilimento Balneare Dario Padovani Montesilvano"
                    src="https://maps.google.com/maps?q=Viale%20Aldo%20Moro%20135,%20Montesilvano&t=&z=15&ie=UTF8&iwloc=&output=embed"
                    className="w-full h-[270px] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </ConsentScriptGate>
              </div>
            </div>

            {/* Validated Contact Form */}
            <div className="lg:col-span-6">
              <form
                onSubmit={handleContactSubmit}
                noValidate
                className="rounded-[28px] border border-sand-border bg-sand/60 p-6 sm:p-8 shadow-coastal space-y-4 h-full flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-adriatic-light">
                      Scrivici direttamente
                    </span>
                    <h3 className="font-serif text-2xl font-extrabold text-adriatic mt-1">
                      Richiedi informazioni o abbonamenti stagionali
                    </h3>
                  </div>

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
                        className="block text-xs font-semibold text-[#333333] mb-1"
                      >
                        Nome e Cognome *
                      </label>
                      <input
                        id="ct-name"
                        type="text"
                        autoComplete="name"
                        value={cName}
                        onChange={(e) => setCName(e.target.value)}
                        placeholder="Il tuo nome"
                        className="min-h-[46px] w-full rounded-xl border border-sand-border bg-white px-3.5 text-sm text-adriatic focus:border-adriatic-light focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ct-email"
                        className="block text-xs font-semibold text-[#333333] mb-1"
                      >
                        Email *
                      </label>
                      <input
                        id="ct-email"
                        type="email"
                        autoComplete="email"
                        value={cEmail}
                        onChange={(e) => setCEmail(e.target.value)}
                        placeholder="email@esempio.it"
                        className="min-h-[46px] w-full rounded-xl border border-sand-border bg-white px-3.5 text-sm text-adriatic focus:border-adriatic-light focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ct-phone"
                      className="block text-xs font-semibold text-[#333333] mb-1"
                    >
                      Telefono (opzionale)
                    </label>
                    <input
                      id="ct-phone"
                      type="tel"
                      autoComplete="tel"
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                      placeholder="+39 375 000 0000"
                      className="min-h-[46px] w-full rounded-xl border border-sand-border bg-white px-3.5 text-sm text-adriatic focus:border-adriatic-light focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ct-message"
                      className="block text-xs font-semibold text-[#333333] mb-1"
                    >
                      Messaggio *
                    </label>
                    <textarea
                      id="ct-message"
                      rows={4}
                      value={cMessage}
                      onChange={(e) => setCMessage(e.target.value)}
                      placeholder="Scrivici per abbonamenti stagionali, corsi in spiaggia, attività per bambini o richieste particolari..."
                      className="w-full rounded-xl border border-sand-border bg-white p-3.5 text-sm text-adriatic focus:border-adriatic-light focus:outline-none"
                    />
                  </div>

                  <label className="min-h-[44px] flex items-start gap-3 cursor-pointer text-xs text-[#666666]">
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
                        className="underline font-bold text-adriatic"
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
                </div>

                <button
                  type="submit"
                  disabled={cStatus.type === "sending"}
                  className="min-h-[50px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-adriatic px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-white hover:bg-adriatic-light transition-colors"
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

      {/* 8. Institutional Deep Blue Wave Footer (#0D47A1) with Official Logo Emblem */}
      <footer className="relative bg-adriatic-dark text-sky-100/90 pb-24 lg:pb-12 pt-14 mt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-9 sm:-top-12 leading-none"
        >
          <svg
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
            className="w-full h-10 sm:h-14"
          >
            <path
              d="M0,45 C320,90 420,0 720,45 C1020,90 1120,0 1440,45 L1440,90 L0,90 Z"
              fill="#0D47A1"
            />
          </svg>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between border-b border-white/15 pb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <img
                src="/images/logo.png"
                alt="Logo Dario Padovani"
                loading="lazy"
                className="h-20 w-20 rounded-full object-cover bg-white p-1 shadow-lg shrink-0"
              />
              <div className="space-y-1.5">
                <span className="font-cursive text-3xl sm:text-4xl font-bold text-white block leading-none">
                  New Dario Padovani
                </span>
                <p className="text-xs sm:text-sm text-sky-100/85">
                  Stabilimento Balneare Dario Padovani • Viale Aldo Moro 135,
                  65015 Montesilvano (PE)
                </p>
                <p className="text-xs text-sky-100/75">
                  Tel. / WhatsApp: +39 375 740 7689 • Email:
                  info@dariopadovani.it • P.IVA [PARTITA_IVA]
                </p>
                <div className="flex items-center gap-2.5 pt-1.5">
                  <a
                    href="https://www.facebook.com/stabilimentodariopadovani"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] inline-flex items-center rounded-full bg-white/10 px-4 text-xs font-bold text-white hover:bg-terracotta hover:text-adriatic transition-colors"
                  >
                    Facebook
                  </a>
                  <a
                    href="https://www.instagram.com/newdariopadovani/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] inline-flex items-center rounded-full bg-white/10 px-4 text-xs font-bold text-white hover:bg-terracotta hover:text-adriatic transition-colors"
                  >
                    Instagram
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
              <Link
                href="/privacy-policy"
                className="min-h-[44px] inline-flex items-center rounded-full border border-white/20 px-4 hover:bg-white/10 text-white transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/cookie-policy"
                className="min-h-[44px] inline-flex items-center rounded-full border border-white/20 px-4 hover:bg-white/10 text-white transition-colors"
              >
                Cookie Policy
              </Link>
              <button
                type="button"
                onClick={openPreferences}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full bg-terracotta px-4 font-extrabold text-adriatic hover:bg-terracotta-hover transition-colors"
              >
                <Cookie className="h-3.5 w-3.5" />
                <span>Gestisci preferenze cookie</span>
              </button>
              <Link
                href="/admin"
                className="min-h-[44px] inline-flex items-center rounded-full border border-white/20 px-4 hover:bg-white/10 text-sky-100 transition-colors"
              >
                Area Admin
              </Link>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-sky-100/65">
            <span>
              © {new Date().getFullYear()} Stabilimento Balneare Dario Padovani
              — Montesilvano (PE). Tutti i diritti riservati.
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
