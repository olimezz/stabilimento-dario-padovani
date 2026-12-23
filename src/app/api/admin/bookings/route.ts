import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/auth";
import {
  createAdminManualBooking,
  patchAdminBooking,
} from "@/lib/store";
import {
  adminManualBookingSchema,
  adminPatchBookingSchema,
} from "@/lib/validation";

export async function POST(req: NextRequest) {
  const session = await verifyAdminRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = adminManualBookingSchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        "Dati prenotazione manuale non validi.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const booking = await createAdminManualBooking(parsed.data);
    return NextResponse.json({ ok: true, booking }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Impossibile creare prenotazione.";
    return NextResponse.json({ error: msg }, { status: 409 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await verifyAdminRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = adminPatchBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parametri aggiornamento non validi." },
        { status: 400 }
      );
    }

    const booking = await patchAdminBooking(parsed.data);
    return NextResponse.json({ ok: true, booking });
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Impossibile aggiornare la prenotazione.";
    return NextResponse.json({ error: msg }, { status: 409 });
  }
}
