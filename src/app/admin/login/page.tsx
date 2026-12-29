/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { adminLoginSchema } from "@/lib/validation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = adminLoginSchema.safeParse({
      email,
      password,
      websiteHoneypot,
    });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message || "Inserisci credenziali valide."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, websiteHoneypot }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Accesso negato.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Impossibile contattare il server di autenticazione.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-sand flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center gap-2 text-xs font-semibold text-adriatic hover:text-terracotta transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Torna al sito pubblico
        </Link>

        <div className="rounded-3xl border border-sand-border bg-white p-7 sm:p-9 shadow-coastal-lg">
          <div className="flex items-center gap-3.5 mb-6">
            <img
              src="/images/logo.png"
              alt="Logo Dario Padovani"
              className="h-14 w-14 rounded-full object-cover bg-white p-0.5 border border-sand-border shadow-xs shrink-0"
            />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-adriatic-light block">
                Area Riservata Direzione
              </span>
              <h1 className="font-cursive text-3xl font-bold text-adriatic leading-tight">
                New Dario Padovani
              </h1>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Anti-spam Honeypot */}
            <div
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
            >
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteHoneypot}
                onChange={(e) => setWebsiteHoneypot(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="adm-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Email Amministratore
              </label>
              <input
                id="adm-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@dariopadovani.it"
                className="min-h-[48px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm text-adriatic focus:border-adriatic focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="adm-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <input
                id="adm-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="min-h-[48px] w-full rounded-xl border border-sand-border bg-sand px-3.5 text-sm text-adriatic focus:border-adriatic focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2 text-xs font-medium text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-umbrella-occupied" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-adriatic px-5 py-3 text-sm font-semibold text-white hover:bg-adriatic-light disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Autenticazione sicura...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Accedi alla Dashboard</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-sand-border pt-4 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="h-4 w-4 text-umbrella-free shrink-0" />
            <span>
              Sessione protetta da cookie firmato HMAC-SHA256 HttpOnly &amp;
              Rate Limiting anti-bruteforce.
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
