import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/auth";
import { setUmbrellaMaintenance } from "@/lib/store";
import { adminMaintenanceSchema } from "@/lib/validation";

export async function PATCH(req: NextRequest) {
  const session = await verifyAdminRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = adminMaintenanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parametri manutenzione non validi." },
        { status: 400 }
      );
    }

    const umbrella = await setUmbrellaMaintenance(parsed.data);
    return NextResponse.json({ ok: true, umbrella });
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Errore aggiornamento stato manutenzione.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
