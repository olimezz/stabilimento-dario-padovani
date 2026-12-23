import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  addDaysIso,
  countDaysInclusive,
  isValidIsoDate,
  todayIsoLocal,
} from "@/lib/dates";
import { getAvailabilityResponse } from "@/lib/store";

const querySchema = z.object({
  startDate: z.string().refine(isValidIsoDate),
  endDate: z.string().refine(isValidIsoDate),
  row: z
    .string()
    .optional()
    .transform((v) => (v && v !== "ALL" ? Number(v) : null))
    .refine((v) => v === null || (v >= 1 && v <= 5), "Fila non valida"),
  extraLounger: z.coerce.number().int().min(0).max(2).default(0),
  directorChair: z.coerce.number().int().min(0).max(2).default(0),
  changingCabin: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  parkingSpot: z
    .string()
    .optional()
    .transform((v) => v === "true"),
});

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const defaultStart = addDaysIso(todayIsoLocal(), 1);
    const defaultEnd = addDaysIso(todayIsoLocal(), 4);

    const parsed = querySchema.safeParse({
      startDate: sp.get("startDate") || defaultStart,
      endDate: sp.get("endDate") || defaultEnd,
      row: sp.get("row") || undefined,
      extraLounger: sp.get("extraLounger") || "0",
      directorChair: sp.get("directorChair") || "0",
      changingCabin: sp.get("changingCabin") || "false",
      parkingSpot: sp.get("parkingSpot") || "false",
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Parametri di ricerca non validi.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      startDate,
      endDate,
      row,
      extraLounger,
      directorChair,
      changingCabin,
      parkingSpot,
    } = parsed.data;

    if (endDate < startDate) {
      return NextResponse.json(
        { error: "La data di check-out deve essere uguale o successiva al check-in." },
        { status: 400 }
      );
    }

    if (countDaysInclusive(startDate, endDate) > 45) {
      return NextResponse.json(
        { error: "Seleziona un periodo massimo di 45 giornate." },
        { status: 400 }
      );
    }

    const payload = await getAvailabilityResponse({
      startDate,
      endDate,
      preferredRow: row,
      extras: {
        extraLounger,
        directorChair,
        changingCabin,
        parkingSpot,
      },
    });

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Errore interno del server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
