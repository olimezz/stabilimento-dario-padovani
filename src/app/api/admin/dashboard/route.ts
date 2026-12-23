import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/auth";
import { isValidIsoDate, todayIsoLocal } from "@/lib/dates";
import { getAdminDashboardData } from "@/lib/store";

export async function GET(req: NextRequest) {
  const session = await verifyAdminRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Non autorizzato." }, { status: 401 });
  }

  const rawDate = req.nextUrl.searchParams.get("date");
  const selectedDate =
    rawDate && isValidIsoDate(rawDate) ? rawDate : todayIsoLocal();

  try {
    const data = await getAdminDashboardData(selectedDate);
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Errore caricamento dashboard.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
