"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";

export interface CookiePreferences {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

interface CookieConsentContextValue {
  preferences: CookiePreferences | null;
  hasDecided: boolean;
  isBannerOpen: boolean;
  isModalOpen: boolean;
  acceptAll: () => void;
  rejectAll: () => void;
  saveCustom: (prefs: { analytics: boolean; marketing: boolean }) => void;
  openPreferences: () => void;
  closePreferences: () => void;
}

const STORAGE_KEY = "dp_gdpr_cookie_consent_v1";

const CookieConsentContext = createContext<CookieConsentContextValue | null>(
  null
);

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error(
      "useCookieConsent deve essere utilizzato dentro CookieConsentProvider"
    );
  }
  return ctx;
}

/**
 * Preventive blocker component for third-party scripts / embeds (Analytics, Meta Pixel, Maps).
 * Renders children ONLY after explicit user opt-in for the requested category.
 */
export function ConsentScriptGate({
  category,
  children,
  fallback = null,
}: {
  category: "analytics" | "marketing";
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { preferences } = useCookieConsent();
  const allowed = Boolean(preferences && preferences[category]);
  if (!allowed) return <>{fallback}</>;
  return <>{children}</>;
}

export function CookieConsentProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [preferences, setPreferences] = useState<CookiePreferences | null>(
    null
  );
  const [hydrated, setHydrated] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draftAnalytics, setDraftAnalytics] = useState(false);
  const [draftMarketing, setDraftMarketing] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CookiePreferences;
        if (
          parsed &&
          typeof parsed.analytics === "boolean" &&
          typeof parsed.marketing === "boolean"
        ) {
          setPreferences({
            necessary: true,
            analytics: parsed.analytics,
            marketing: parsed.marketing,
            updatedAt: parsed.updatedAt || new Date().toISOString(),
          });
          setDraftAnalytics(parsed.analytics);
          setDraftMarketing(parsed.marketing);
        }
      }
    } catch {
      // Ignore storage read issues
    } finally {
      setHydrated(true);
    }
  }, []);

  const persist = useCallback((next: CookiePreferences) => {
    setPreferences(next);
    setDraftAnalytics(next.analytics);
    setDraftMarketing(next.marketing);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const acceptAll = useCallback(() => {
    persist({
      necessary: true,
      analytics: true,
      marketing: true,
      updatedAt: new Date().toISOString(),
    });
    setIsModalOpen(false);
  }, [persist]);

  const rejectAll = useCallback(() => {
    persist({
      necessary: true,
      analytics: false,
      marketing: false,
      updatedAt: new Date().toISOString(),
    });
    setIsModalOpen(false);
  }, [persist]);

  const saveCustom = useCallback(
    (prefs: { analytics: boolean; marketing: boolean }) => {
      persist({
        necessary: true,
        analytics: prefs.analytics,
        marketing: prefs.marketing,
        updatedAt: new Date().toISOString(),
      });
      setIsModalOpen(false);
    },
    [persist]
  );

  const openPreferences = useCallback(() => {
    setDraftAnalytics(preferences?.analytics ?? false);
    setDraftMarketing(preferences?.marketing ?? false);
    setIsModalOpen(true);
  }, [preferences]);

  const closePreferences = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const hasDecided = preferences !== null;
  const isBannerOpen = hydrated && !hasDecided && !isModalOpen;

  const value = useMemo<CookieConsentContextValue>(
    () => ({
      preferences,
      hasDecided,
      isBannerOpen,
      isModalOpen,
      acceptAll,
      rejectAll,
      saveCustom,
      openPreferences,
      closePreferences,
    }),
    [
      preferences,
      hasDecided,
      isBannerOpen,
      isModalOpen,
      acceptAll,
      rejectAll,
      saveCustom,
      openPreferences,
      closePreferences,
    ]
  );

  return (
    <CookieConsentContext.Provider value={value}>
      {children}

      {/* Preventive Third-Party Script Gate (Google Analytics / Meta Pixel remain blocked until explicit consent) */}
      <ConsentScriptGate category="analytics">
        <meta name="x-gdpr-analytics-consent" content="granted" />
      </ConsentScriptGate>
      <ConsentScriptGate category="marketing">
        <meta name="x-gdpr-marketing-consent" content="granted" />
      </ConsentScriptGate>

      {/* GDPR Banner — Equal Visual Hierarchy per Garante Privacy Italiano Guidelines */}
      <AnimatePresence>
        {isBannerOpen && (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-labelledby="cookie-banner-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-5 pointer-events-none"
          >
            <div className="mx-auto max-w-5xl pointer-events-auto rounded-2xl border border-sand-border bg-white p-5 sm:p-6 shadow-coastal-lg">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2 text-adriatic font-semibold text-sm">
                    <Cookie className="h-4 w-4 text-terracotta shrink-0" />
                    <h2 id="cookie-banner-title">
                      Rispetto della tua Privacy &amp; Gestione Cookie (GDPR)
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Utilizziamo cookie tecnici indispensabili al funzionamento
                    della prenotazione e, solo previo tuo consenso esplicito,
                    cookie analitici e di marketing di terze parti (bloccati
                    preventivamente). Puoi accettare, rifiutare o personalizzare
                    la scelta in qualsiasi momento. Consulta la{" "}
                    <Link
                      href="/cookie-policy"
                      className="underline font-medium text-adriatic hover:text-terracotta"
                    >
                      Cookie Policy
                    </Link>{" "}
                    e la{" "}
                    <Link
                      href="/privacy-policy"
                      className="underline font-medium text-adriatic hover:text-terracotta"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </div>

                {/* 3 Buttons with strictly EQUAL visual hierarchy & 44px+ touch targets */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={acceptAll}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border-2 border-adriatic bg-white text-adriatic font-semibold text-sm hover:bg-adriatic hover:text-white transition-colors"
                  >
                    Accetta tutti
                  </button>
                  <button
                    type="button"
                    onClick={rejectAll}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border-2 border-adriatic bg-white text-adriatic font-semibold text-sm hover:bg-adriatic hover:text-white transition-colors"
                  >
                    Rifiuta tutti
                  </button>
                  <button
                    type="button"
                    onClick={openPreferences}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border-2 border-adriatic bg-white text-adriatic font-semibold text-sm hover:bg-adriatic hover:text-white transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <SlidersHorizontal className="h-4 w-4 shrink-0" />
                    <span>Personalizza preferenze</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Granular Preferences Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-adriatic-dark/50 backdrop-blur-xs p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-xl rounded-2xl border border-sand-border bg-white p-5 sm:p-7 shadow-coastal-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4 border-b border-sand-border pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-adriatic-light">
                    Centro Preferenze GDPR
                  </span>
                  <h2
                    id="cookie-modal-title"
                    className="font-serif text-xl sm:text-2xl text-adriatic mt-0.5"
                  >
                    Personalizza preferenze cookie
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closePreferences}
                  aria-label="Chiudi pannello preferenze cookie"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sand-border text-slate-500 hover:text-adriatic hover:bg-sand transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="py-5 space-y-4">
                {/* Necessary */}
                <div className="rounded-xl border border-sand-border bg-sand p-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-umbrella-free" />
                      <h3 className="font-semibold text-sm text-adriatic">
                        Cookie Tecnici &amp; Strettamente Necessari
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Indispensabili per gestire il carrello ombrelloni, la
                      sicurezza di sessione e memorizzare le tue scelte privacy.
                      Non richiedono consenso.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-umbrella-free/15 px-3 py-1 text-xs font-semibold text-umbrella-free">
                    Sempre attivi
                  </span>
                </div>

                {/* Analytics */}
                <div className="rounded-xl border border-sand-border bg-white p-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-sm text-adriatic">
                      Cookie Analitici Statistiche
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Ci aiutano a misurare in forma aggregata le visite alle
                      file della spiaggia e le performance del motore di
                      prenotazione. Bloccati di default.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draftAnalytics}
                    aria-label="Attiva o disattiva cookie analitici"
                    onClick={() => setDraftAnalytics((v) => !v)}
                    className={`min-h-[44px] min-w-[64px] shrink-0 inline-flex items-center rounded-full px-1.5 transition-colors ${
                      draftAnalytics ? "bg-adriatic" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`h-6 w-6 rounded-full bg-white shadow transition-transform ${
                        draftAnalytics ? "translate-x-7" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Marketing */}
                <div className="rounded-xl border border-sand-border bg-white p-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-sm text-adriatic">
                      Cookie di Marketing &amp; Mappe Esterne
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Abilitano mappe interattive di terze parti e comunicazioni
                      promozionali stagionali personalizzate. Bloccati fino al
                      consenso.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draftMarketing}
                    aria-label="Attiva o disattiva cookie di marketing"
                    onClick={() => setDraftMarketing((v) => !v)}
                    className={`min-h-[44px] min-w-[64px] shrink-0 inline-flex items-center rounded-full px-1.5 transition-colors ${
                      draftMarketing ? "bg-adriatic" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`h-6 w-6 rounded-full bg-white shadow transition-transform ${
                        draftMarketing ? "translate-x-7" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 border-t border-sand-border pt-4">
                <button
                  type="button"
                  onClick={rejectAll}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border-2 border-adriatic bg-white text-adriatic font-semibold text-sm hover:bg-sand transition-colors"
                >
                  Rifiuta tutti
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border-2 border-adriatic bg-white text-adriatic font-semibold text-sm hover:bg-sand transition-colors"
                >
                  Accetta tutti
                </button>
                <button
                  type="button"
                  onClick={() =>
                    saveCustom({
                      analytics: draftAnalytics,
                      marketing: draftMarketing,
                    })
                  }
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-adriatic text-white font-semibold text-sm hover:bg-adriatic-light transition-colors"
                >
                  Salva preferenze
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </CookieConsentContext.Provider>
  );
}
