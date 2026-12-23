import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  getAdminCookieOptions,
  verifyAdminCredentials,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { adminLoginSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limitCheck = checkRateLimit({
    key: `admin_login:${ip}`,
    limit: 6,
    windowMs: 5 * 60 * 1000, // max 6 login attempts per 5 minutes
  });

  if (!limitCheck.allowed) {
    return NextResponse.json(
      {
        error: `Troppi tentativi di accesso. Attendi ${limitCheck.retryAfterSeconds} secondi.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limitCheck.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const body = await req.json();

    if (
      body &&
      typeof body.websiteHoneypot === "string" &&
      body.websiteHoneypot.trim().length > 0
    ) {
      return NextResponse.json(
        { error: "Accesso rifiutato." },
        { status: 400 }
      );
    }

    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Inserisci email e password valide." },
        { status: 400 }
      );
    }

    const isValid = verifyAdminCredentials(
      parsed.data.email,
      parsed.data.password
    );
    if (!isValid) {
      return NextResponse.json(
        { error: "Credenziali non valide. Verifica email e password." },
        { status: 401 }
      );
    }

    const token = await createAdminSessionToken(parsed.data.email);
    const res = NextResponse.json({ ok: true, email: parsed.data.email });
    res.cookies.set(ADMIN_SESSION_COOKIE, token, getAdminCookieOptions());
    return res;
  } catch {
    return NextResponse.json(
      { error: "Errore durante l'autenticazione." },
      { status: 500 }
    );
  }
}
