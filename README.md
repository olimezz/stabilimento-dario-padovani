# Stabilimento Balneare Dario Padovani — Web App & Gestionale

Applicazione web full-stack booking-driven ad alta conversione per lo **Stabilimento Balneare Dario Padovani**, progettata secondo il design system **Coastal Editorial & Modern Beach Club**.

## Stack Tecnologico
- **Framework:** Next.js 15 (App Router) + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS (mobile-first `375px` → `1440px+`, touch target ≥ `44x44px`)
- **Icone & Analytics:** `lucide-react` + `recharts`
- **Animazioni:** `framer-motion` (GPU-accelerated `transform` & `opacity` + `MotionConfig reducedMotion="user"`)
- **Validazione & Sicurezza:** `zod` (client + server), sanitizzazione anti-XSS, Honeypot anti-spam, Rate Limiting IP, cookie di sessione HMAC-SHA256 `HttpOnly` + `SameSite=Lax`, Middleware Next.js su `/admin` e `/api/admin/*`, header HTTP CSP/HSTS/XFO in `next.config.ts`.
- **Dati & Persistenza:** Store atomico JSON auto-inizializzato (`data/db.json`) con **60 ombrelloni (5 file × 12)** e **90+ prenotazioni simulate** (incluso lo scenario di picco **10–17 Agosto** per testare istantaneamente l'algoritmo **Ricerca Smart Split-Stay**), più schemi pronti per PostgreSQL/Supabase in `prisma/schema.prisma` e `supabase/schema.sql`.

## Avvio Rapido

```bash
npm install
npm run dev
```

Apri `http://localhost:3000` per il **Frontend Pubblico** e `http://localhost:3000/admin` per la **Dashboard Gestionale**.

## Accesso Area Admin (`/admin`)
Le credenziali risiedono esclusivamente lato server in `.env.local` (mai esposte nel bundle client):
- **Email:** `admin@dariopadovani.it`
- **Password:** `PadovaniAdmin2026!`

## Test Rapido Ricerca Smart (Split-Stay)
Nella barra di ricerca della Hero Section clicca sul pulsante rapido **"10–17 Agosto (Prova Ricerca Smart Split-Stay)"**: per quella settimana nessun singolo ombrellone è libero per tutti gli 8 giorni e l'algoritmo evidenzia automaticamente in **Ambra (`#D97706`)** le migliori combinazioni adiacenti (es. `A04` dal 10 al 13 Ago → `A05` dal 14 al 17 Ago) prenotabili in un unico checkout.
