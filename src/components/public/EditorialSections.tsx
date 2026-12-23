"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cookie,
  Handshake,
  LifeBuoy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShowerHead,
  Smile,
  Sparkles,
  Star,
  Sun,
  Umbrella,
  UtensilsCrossed,
  Waves,
} from "lucide-react";
import {
  ConsentScriptGate,
  useCookieConsent,
} from "@/components/gdpr/CookieConsentProvider";
import { contactInquirySchema } from "@/lib/validation";

const QUICK_SERVICES = [
  {
    icon: Umbrella,
    title: "SPIAGGIA ATTREZZATA",
    description: "Assistenza spiaggia a tuo servizio e lettini confortevoli",
  },
  {
    icon: Smile,
    title: "BAMBINI FELICI",
    description: "Area giochi, animazione e tanto divertimento",
  },
  {
    icon: ShowerHead,
    title: "SERVIZI TOP",
    description: "Docce calde, cabine e area relax",
  },
  {
    icon: UtensilsCrossed,
    title: "BAR E RISTORAZIONE",
    description: "Colazioni, snack e aperitivi fronte mare",
  },
  {
    icon: LifeBuoy,
    title: "SICUREZZA SEMPRE",
    description: "Bagnini qualificati e primo soccorso",
  },
];

const EXPERIENCE_CARDS = [
  {
    title: "IL NOSTRO LIDO",
    description: "Scopri gli spazi e l'atmosfera",
    badge: "Dal 1972 a Montesilvano",
    gradient: "from-[#0A4F96] via-[#0077B6] to-[#36A2D5]",
    icon: Waves,
  },
  {
    title: "PER I PIÙ PICCOLI",
    description: "Divertimento e sicurezza sempre garantiti",
    badge: "Famiglie & Bimbi",
    gradient: "from-[#0077B6] via-[#0096C7] to-[#48CAE4]",
    icon: Smile,
  },
  {
    title: "BAR & FOOD",
    description: "Gusta il meglio direttamente in spiaggia",
    badge: "Colazioni & Aperitivi",
    gradient: "from-[#0D47A1] via-[#0A4F96] to-[#0077B6]",
    icon: UtensilsCrossed,
  },
  {
    title: "ATTIVITÀ",
    description: "Sport, corsi e tanto divertimento",
    badge: "Pilates, Fitness & Eventi",
    gradient: "from-[#0A4F96] via-[#1B75BC] to-[#FCA311]",
    icon: Sparkles,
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
      "Vicinanza immediata a Bar & Food, docce calde e Area Giochi",
      "La soluzione più amata per soggiorni di 2+ settimane",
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
    author: "Giuseppe S.",
    rating: 4,
    stay: "Recensione Google • Famiglia",
    quote:
      "Perfetto per le famiglie. L'area giochi e l'animazione tengono impegnati i bambini mentre noi ci rilassiamo. Dario e Adriana sono gentilissimi.",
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
      {/* Quick Services 5-Icon Strip (verbatim from newdariopadovani.com) */}
      <section
        id="servizi"
        className="py-14 sm:py-16 border-t border-sand-border bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {QUICK_SERVICES.map((srv, idx) => {
              const Icon = srv.icon;
              return (
                <motion.div
                  key={srv.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="group text-center px-3 py-4 lg:border-r lg:last:border-r-0 border-sand-border"
                >
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sand text-adriatic-light transition-transform group-hover:scale-110 group-hover:bg-adriatic-light group-hover:text-white shadow-2xs">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="font-serif text-sm font-bold tracking-wide text-adriatic">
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

      {/* "Vivi il mare, ogni giorno." 4 Experience Cards */}
      <section className="py-16 sm:py-20 border-t border-sand-border bg-sand">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="text-center max-w-2xl mx-auto"
          >
            <h2
              style={{ fontSize: "clamp(2.2rem, 4.5vw, 3.4rem)" }}
              className="font-cursive font-bold text-adriatic flex flex-wrap items-center justify-center gap-3"
            >
              <Sun className="h-8 w-8 text-terracotta shrink-0" />
              <span>Vivi il mare, ogni giorno.</span>
              <WaveAccent />
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#666666]">
              Tanti servizi pensati per farti vivere un&apos;estate
              indimenticabile.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EXPERIENCE_CARDS.map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.38, delay: i * 0.05 }}
                  className="group overflow-hidden rounded-[28px] border border-sand-border bg-white shadow-coastal hover:-translate-y-1 transition-transform"
                >
                  <div
                    className={`relative h-36 bg-gradient-to-br ${card.gradient} p-5 flex flex-col justify-between text-white`}
                  >
                    <span className="self-start rounded-full bg-white/20 backdrop-blur-xs px-3 py-1 text-[11px] font-bold">
                      {card.badge}
                    </span>
                    <Icon className="h-10 w-10 text-white/90 self-end transition-transform group-hover:scale-110" />
                  </div>
                  <div className="p-5 text-center">
                    <h3 className="font-serif text-base font-bold text-adriatic">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#666666]">
                      {card.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tariffe Trasparenti per Fila */}
      <section
        id="listino"
        className="py-16 sm:py-20 border-t border-sand-border bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="text-center max-w-2xl mx-auto"
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-adriatic-light">
              Listino Ufficiale Trasparente
            </span>
            <h2
              style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.65rem)" }}
              className="mt-2 font-serif font-bold text-adriatic"
            >
              Tariffe chiare per ogni fila, sconti automatici sui soggiorni lunghi
            </h2>
            <p className="mt-2 text-sm text-[#666666]">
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
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.38, delay: idx * 0.06 }}
                className={`rounded-[28px] border p-6 sm:p-8 flex flex-col justify-between ${
                  tier.highlight
                    ? "border-2 border-adriatic bg-sand shadow-coastal-lg"
                    : "border-sand-border bg-white shadow-coastal"
                }`}
              >
                <div>
                  {tier.highlight && (
                    <span className="inline-block rounded-full bg-adriatic px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white mb-3">
                      Più Richiesta • Esperienza Fronte Mare
                    </span>
                  )}
                  <h3 className="font-serif text-xl font-bold text-adriatic">
                    {tier.zone}
                  </h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-adriatic">
                      {tier.price}
                    </span>
                    <span className="text-sm text-[#666666]">{tier.unit}</span>
                  </div>

                  <ul className="mt-6 space-y-2.5 border-t border-sand-border pt-5">
                    {tier.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-2.5 text-sm text-[#333333]"
                      >
                        <CheckCircle2 className="h-4 w-4 text-umbrella-free shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#prenota"
                  className={`mt-7 min-h-[48px] w-full inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-bold transition-colors ${
                    tier.highlight
                      ? "bg-terracotta text-adriatic hover:bg-terracotta-hover"
                      : "bg-sand text-adriatic border-2 border-adriatic/20 hover:bg-adriatic hover:text-white"
                  }`}
                >
                  Verifica disponibilità sulla mappa
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Blue Gradient WhatsApp Banner (exact match to .banner-blue on newdariopadovani.com) */}
      <section
        style={{
          background: "linear-gradient(135deg, #0A4F96 0%, #0077B6 100%)",
        }}
        className="py-16 sm:py-20 text-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="text-center lg:text-left max-w-xl">
              <h2
                style={{ fontSize: "clamp(1.9rem, 3.6vw, 2.8rem)" }}
                className="font-serif font-extrabold text-white"
              >
                Qui è tutto più semplice.
              </h2>
              <p className="mt-2 text-lg text-sky-100">
                Tu rilassati, al resto pensiamo noi!
              </p>
            </div>

            <div className="w-full max-w-md rounded-[30px] bg-white p-6 sm:p-8 text-center text-adriatic shadow-coastal-lg">
              <div className="flex items-center justify-center gap-3.5 mb-5">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366]">
                  <MessageCircle className="h-7 w-7" />
                </span>
                <div className="text-left">
                  <span className="block text-xs font-semibold text-[#666666]">
                    Hai domande?
                  </span>
                  <h3 className="font-serif text-xl font-bold text-adriatic">
                    Scrivici su WhatsApp!
                  </h3>
                </div>
              </div>
              <a
                href="https://wa.me/393757407689"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-6 py-3 text-sm font-bold uppercase tracking-wide text-adriatic hover:bg-terracotta-hover transition-colors"
              >
                <span>Chatta con noi</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Partnership Section (verbatim from newdariopadovani.com) */}
      <section className="py-12 sm:py-16 bg-white border-b border-sand-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[30px] border border-sand-border bg-sand p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-adriatic-light mb-2">
                <Handshake className="h-4 w-4" />
                <span>Collaborazioni &amp; Vantaggi Locali</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-adriatic">
                Le Nostre Partnership
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#666666]">
                Collaboriamo con le migliori realtà locali per offrirti vantaggi
                esclusivi durante la tua vacanza, inclusi corsi benessere,
                pilates e ginnastica posturale in riva al mare.
              </p>
            </div>
            <a
              href="#contatti"
              className="min-h-[48px] shrink-0 inline-flex items-center gap-2 rounded-full border-2 border-adriatic px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wide text-adriatic hover:bg-adriatic hover:text-white transition-colors"
            >
              <span>Scopri le partnership</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Social Proof Carousel — Verbatim Google Reviews from newdariopadovani.com */}
      <section
        id="recensioni"
        className="py-16 sm:py-20 bg-white"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-sand px-3.5 py-1.5 border border-sand-border text-xs font-bold text-adriatic">
                <div className="flex items-center text-terracotta">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span>Recensioni Verificate Google • Montesilvano</span>
              </div>
              <h2
                style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.5rem)" }}
                className="mt-3 font-serif font-bold text-adriatic"
              >
                Le parole delle famiglie che tornano ogni estate
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Recensione precedente"
                onClick={() =>
                  setReviewIdx((i) => (i - 1 + REVIEWS.length) % REVIEWS.length)
                }
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-sand-border bg-sand text-adriatic hover:bg-adriatic hover:text-white transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Recensione successiva"
                onClick={() => setReviewIdx((i) => (i + 1) % REVIEWS.length)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-sand-border bg-sand text-adriatic hover:bg-adriatic hover:text-white transition-colors"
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
            className="mt-8 rounded-[30px] border border-sand-border bg-sand p-6 sm:p-10 shadow-coastal"
          >
            <div className="flex items-center gap-1 text-terracotta mb-4">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < currentReview.rating
                      ? "fill-current"
                      : "text-slate-300"
                  }`}
                />
              ))}
            </div>
            <blockquote className="font-serif text-lg sm:text-2xl font-semibold text-adriatic leading-relaxed italic">
              &ldquo;{currentReview.quote}&rdquo;
            </blockquote>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-sand-border pt-4 text-xs sm:text-sm">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-adriatic-light text-xs font-bold text-white">
                  {currentReview.author.slice(0, 2).toUpperCase()}
                </span>
                <strong className="text-adriatic">
                  — {currentReview.author}
                </strong>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#666666] border border-sand-border">
                {currentReview.stay}
              </span>
            </div>
          </motion.div>

          {/* Carousel Dots */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {REVIEWS.map((r, i) => (
              <button
                key={r.author}
                type="button"
                aria-label={`Mostra recensione di ${r.author}`}
                onClick={() => setReviewIdx(i)}
                className={`h-2.5 rounded-full transition-all ${
                  i === reviewIdx
                    ? "w-7 bg-adriatic-light"
                    : "w-2.5 bg-slate-300 hover:bg-adriatic-light/60"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Dove Siamo & Contatti (Real Montesilvano Data from newdariopadovani.com) */}
      <section
        id="contatti"
        className="py-16 sm:py-20 border-t border-sand-border bg-sand"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2
              style={{ fontSize: "clamp(2.2rem, 4.5vw, 3.4rem)" }}
              className="font-cursive font-bold text-adriatic flex flex-wrap items-center justify-center gap-3"
            >
              <MapPin className="h-8 w-8 text-terracotta shrink-0" />
              <span>Dove siamo</span>
              <WaveAccent />
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Direct Contact Details & GDPR-Gated Real Google Map */}
            <div className="lg:col-span-6 space-y-5">
              <div className="rounded-[28px] border border-sand-border bg-white p-6 shadow-coastal space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-adriatic">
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
                    className="min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-full bg-sand px-4 py-2 text-xs font-bold uppercase tracking-wide text-adriatic-light border border-sand-border hover:bg-adriatic-light hover:text-white transition-colors"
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
                    className="min-h-[48px] rounded-2xl border border-[#25D366]/35 bg-[#25D366]/10 p-3.5 hover:bg-[#25D366]/15 transition-colors block"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                      <MessageCircle className="h-4 w-4 text-[#25D366]" />
                      WhatsApp Diretto
                    </div>
                    <p className="mt-1 text-sm font-bold text-adriatic">
                      +39 375 740 7689
                    </p>
                  </a>

                  <a
                    href="tel:+393757407689"
                    className="min-h-[48px] rounded-2xl border border-sand-border bg-sand p-3.5 hover:border-adriatic-light transition-colors block"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-adriatic-light">
                      <Phone className="h-4 w-4" />
                      Telefono
                    </div>
                    <p className="mt-1 text-sm font-bold text-adriatic">
                      +39 375 740 7689
                    </p>
                  </a>

                  <a
                    href="mailto:info@dariopadovani.it"
                    className="min-h-[48px] sm:col-span-2 rounded-2xl border border-sand-border bg-sand p-3.5 hover:border-adriatic-light transition-colors block"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-adriatic-light">
                      <Mail className="h-4 w-4" />
                      Email Ufficiale
                    </div>
                    <p className="mt-1 text-sm font-bold text-adriatic">
                      info@dariopadovani.it
                    </p>
                  </a>
                </div>
              </div>

              {/* GDPR Preventive Third-Party Map Gate (exact Montesilvano embed) */}
              <div className="overflow-hidden rounded-[28px] border border-sand-border bg-white shadow-coastal">
                <ConsentScriptGate
                  category="marketing"
                  fallback={
                    <div className="min-h-[240px] bg-sand p-6 flex flex-col items-center justify-center text-center gap-3">
                      <Cookie className="h-9 w-9 text-adriatic-light" />
                      <div>
                        <span className="text-sm font-bold text-adriatic block">
                          Accetta i cookie di Marketing per visualizzare la mappa
                        </span>
                        <p className="text-xs text-[#666666] mt-1 max-w-sm">
                          Viale Aldo Moro 135, 65015 Montesilvano (PE) — Le
                          mappe esterne restano bloccate fino al tuo consenso
                          esplicito.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={openPreferences}
                        className="min-h-[44px] rounded-full bg-terracotta px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-adriatic hover:bg-terracotta-hover transition-colors"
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
                className="rounded-[28px] border border-sand-border bg-white p-6 sm:p-8 shadow-coastal space-y-4 h-full flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-adriatic-light">
                      Scrivici direttamente
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-adriatic mt-1">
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
                        value={cName}
                        onChange={(e) => setCName(e.target.value)}
                        placeholder="Il tuo nome"
                        className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm text-adriatic focus:border-adriatic-light focus:bg-white focus:outline-none"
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
                        value={cEmail}
                        onChange={(e) => setCEmail(e.target.value)}
                        placeholder="email@esempio.it"
                        className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm text-adriatic focus:border-adriatic-light focus:bg-white focus:outline-none"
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
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                      placeholder="+39 375 000 0000"
                      className="min-h-[46px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm text-adriatic focus:border-adriatic-light focus:bg-white focus:outline-none"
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
                      className="w-full rounded-xl border border-sand-border bg-sand p-3.5 text-sm text-adriatic focus:border-adriatic-light focus:bg-white focus:outline-none"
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
                </div>

                <button
                  type="submit"
                  disabled={cStatus.type === "sending"}
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-adriatic px-5 py-3 text-sm font-bold text-white hover:bg-adriatic-light transition-colors"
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

      {/* Institutional Deep Blue Footer with Top Wave (#0D47A1 from newdariopadovani.com) */}
      <footer className="relative bg-adriatic-dark text-sky-100/90 pb-24 lg:pb-12 pt-14 mt-6">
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
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between border-b border-white/15 pb-8">
            <div className="space-y-2">
              <span className="font-cursive text-3xl sm:text-4xl font-bold text-white block leading-none">
                New Dario Padovani
              </span>
              <p className="text-xs sm:text-sm text-sky-100/80">
                Stabilimento Balneare Dario Padovani • Viale Aldo Moro 135,
                65015 Montesilvano (PE)
              </p>
              <p className="text-xs text-sky-100/75">
                Tel. / WhatsApp: +39 375 740 7689 • Email: info@dariopadovani.it
                • P.IVA [PARTITA_IVA]
              </p>
              <div className="flex items-center gap-2.5 pt-2">
                <a
                  href="https://www.facebook.com/stabilimentodariopadovani"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center rounded-full bg-white/10 px-4 text-xs font-bold text-white hover:bg-terracotta hover:text-adriatic transition-colors"
                >
                  Facebook
                </a>
                <a
                  href="https://www.instagram.com/newdariopadovani/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center rounded-full bg-white/10 px-4 text-xs font-bold text-white hover:bg-terracotta hover:text-adriatic transition-colors"
                >
                  Instagram
                </a>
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
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full bg-terracotta px-4 font-bold text-adriatic hover:bg-terracotta-hover transition-colors"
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
