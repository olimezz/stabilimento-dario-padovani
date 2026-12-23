import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { publicBookingSchema } from "@/lib/validation";
import { createPublicBooking } from "@/lib/store";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limitCheck = checkRateLimit({
    key: `public_booking:${ip}`,
    limit: 10,
    windowMs: 5 * 60 * 1000, // 10 bookings per 5 minutes per IP
  });

  if (!limitCheck.allowed) {
    return NextResponse.json(
      {
        error: `Troppe richieste ravvicinate. Riprova tra ${limitCheck.retryAfterSeconds} secondi.`,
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
    const rawBody = await req.json();

    // Anti-spam honeypot check
    if (
      rawBody &&
      typeof rawBody.websiteHoneypot === "string" &&
      rawBody.websiteHoneypot.trim().length > 0
    ) {
      return NextResponse.json(
        { error: "Richiesta bloccata dal filtro anti-spam." },
        { status: 400 }
      );
    }

    const parsed = publicBookingSchema.safeParse(rawBody);
    if (!parsed.success) {
      const flat = parsed.error.flatten();
      const firstError =
        Object.values(flat.fieldErrors).flat()[0] ||
        flat.formErrors[0] ||
        "Controlla i campi del modulo di prenotazione.";
      return NextResponse.json(
        {
          error: firstError,
          fieldErrors: flat.fieldErrors,
        },
        { status: 400 }
      );
    }

    const created = await createPublicBooking(parsed.data);

    return NextResponse.json(
      {
        ok: true,
        groupCode: created.groupCode,
        bookings: created.bookings,
        serverTotalCents: created.serverTotalCents,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Impossibile completare la prenotazione.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
