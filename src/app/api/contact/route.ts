import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactInquirySchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit({
    key: `contact_form:${ip}`,
    limit: 6,
    windowMs: 5 * 60 * 1000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Troppe richieste inviate. Riprova tra ${limit.retryAfterSeconds} secondi.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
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
        { error: "Invio bloccato dal filtro anti-spam." },
        { status: 400 }
      );
    }

    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      const flat = parsed.error.flatten();
      const firstErr =
        Object.values(flat.fieldErrors).flat()[0] ||
        "Verifica i campi del modulo contatti.";
      return NextResponse.json(
        { error: firstErr, fieldErrors: flat.fieldErrors },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      referenceCode: `MSG-${Math.floor(10000 + Math.random() * 90000)}`,
      receivedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Errore nell'elaborazione della richiesta." },
      { status: 500 }
    );
  }
}
