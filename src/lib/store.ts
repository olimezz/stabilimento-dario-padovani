import { promises as fs } from "fs";
import path from "path";
import {
  Booking,
  BookingExtras,
  RowZone,
  SplitStayProposal,
  Umbrella,
  UmbrellaAvailabilityItem,
} from "@/types/beach";
import {
  addDaysIso,
  countDaysInclusive,
  enumerateDaysInclusive,
  formatItalianDateShort,
  rangesOverlap,
  todayIsoLocal,
} from "@/lib/dates";
import {
  calculateBookingPrice,
  DEFAULT_EXTRAS,
  getRowBaseRateCents,
} from "@/lib/pricing";
import {
  computeAvailabilityMatrix,
  findSplitStayProposals,
} from "@/lib/split-stay";
import { PublicBookingInput } from "@/lib/validation";

export interface DatabaseState {
  version: number;
  seededReferenceDate: string;
  umbrellas: Umbrella[];
  bookings: Booking[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const DB_VERSION = 1;

const ROW_LETTERS = ["A", "B", "C", "D", "E"] as const;

function buildSeedUmbrellas(): Umbrella[] {
  const umbrellas: Umbrella[] = [];
  let number = 1;

  for (let r = 1; r <= 5; r++) {
    const row = r as 1 | 2 | 3 | 4 | 5;
    const letter = ROW_LETTERS[r - 1];
    let zone: RowZone = "RELAX";
    let zoneLabel = "Fila 4–5 Pineta & Brezza (Relax)";
    let includedItems = [
      "1 Ombrellone Ampio Ventilato",
      "2 Lettini prendisole in alluminio",
      "Accesso rapido area lounge & giochi bimbi",
    ];

    if (row === 1) {
      zone = "VIP";
      zoneLabel = "Fila 1 Fronte Mare (VIP)";
      includedItems = [
        "1 Ombrellone King Size in tessuto nautico",
        "2 Lettini Maxi con cuscino poggiatesta",
        "Cassaforte solare & tavolino in teak",
        "Servizio bar & ristorante all'ombrellone",
      ];
    } else if (row === 2 || row === 3) {
      zone = "STANDARD";
      zoneLabel = "Fila 2–3 Centrale (Standard)";
      includedItems = [
        "1 Ombrellone Classico Adriatico",
        "2 Lettini prendisole reclinabili",
        "Tavolino portaoggetti con gancio borse",
      ];
    }

    const baseRateCents = getRowBaseRateCents(row);

    for (let col = 1; col <= 12; col++) {
      const id = `umb-${String(number).padStart(2, "0")}`;
      const code = `${letter}${String(col).padStart(2, "0")}`;
      const isMaintenanceDemo = code === "E11";

      umbrellas.push({
        id,
        number,
        code,
        row,
        column: col,
        zone,
        zoneLabel,
        baseRateCents,
        includedItems,
        isBlocked: isMaintenanceDemo,
        blockReason: isMaintenanceDemo
          ? "Sostituzione snodo antivento programmato"
          : undefined,
      });
      number++;
    }
  }

  return umbrellas;
}

const GUEST_DIRECTORY = [
  { name: "Marco Ferretti", email: "m.ferretti@example.it", phone: "+39 347 812 4490" },
  { name: "Giulia Contarini", email: "giulia.contarini@example.it", phone: "+39 338 529 1184" },
  { name: "Alessandro Rinaldi", email: "a.rinaldi@example.it", phone: "+39 340 993 2741" },
  { name: "Chiara Bellini", email: "chiara.bellini@example.it", phone: "+39 335 612 7805" },
  { name: "Matteo Valentini", email: "matteo.valentini@example.it", phone: "+39 349 204 8851" },
  { name: "Elena Marchetti", email: "elena.marchetti@example.it", phone: "+39 333 774 0923" },
  { name: "Davide Lombardo", email: "d.lombardo@example.it", phone: "+39 348 110 5632" },
  { name: "Francesca De Santis", email: "f.desantis@example.it", phone: "+39 328 456 9102" },
  { name: "Lorenzo Cattaneo", email: "l.cattaneo@example.it", phone: "+39 339 845 3019" },
  { name: "Sofia Pellegrini", email: "sofia.pellegrini@example.it", phone: "+39 346 318 6740" },
  { name: "Tommaso Sartori", email: "t.sartori@example.it", phone: "+39 334 902 4418" },
  { name: "Beatrice Moretti", email: "b.moretti@example.it", phone: "+39 347 553 1209" },
  { name: "Federico Barbieri", email: "f.barbieri@example.it", phone: "+39 331 678 9043" },
  { name: "Martina Galli", email: "martina.galli@example.it", phone: "+39 342 809 3351" },
  { name: "Nicola Trevisan", email: "n.trevisan@example.it", phone: "+39 345 129 8744" },
  { name: "Valeria Mazzoni", email: "valeria.mazzoni@example.it", phone: "+39 338 240 6159" },
  { name: "Simone Costantini", email: "s.costantini@example.it", phone: "+39 349 765 2310" },
  { name: "Laura Benedetti", email: "laura.benedetti@example.it", phone: "+39 329 501 7782" },
  { name: "Andrea Donati", email: "andrea.donati@example.it", phone: "+39 340 312 6945" },
  { name: "Camilla Rossetti", email: "camilla.rossetti@example.it", phone: "+39 335 897 4120" },
  { name: "Stefano Pagani", email: "s.pagani@example.it", phone: "+39 347 934 0281" },
  { name: "Arianna Silvestri", email: "a.silvestri@example.it", phone: "+39 333 419 8560" },
  { name: "Lukas Weber", email: "lukas.weber@example.de", phone: "+49 171 4829103" },
  { name: "Claire Dubois", email: "claire.dubois@example.fr", phone: "+33 6 42 88 19 04" },
];

function buildSeedDatabase(): DatabaseState {
  const umbrellas = buildSeedUmbrellas();
  const umbrellaByCode = new Map(umbrellas.map((u) => [u.code, u]));
  const today = todayIsoLocal();
  const bookings: Booking[] = [];
  let seq = 1;

  const pushBooking = (params: {
    code: string;
    guestIdx: number;
    startDate: string;
    endDate: string;
    paymentStatus?: "PAID" | "PENDING";
    kind?: "STANDARD" | "SPLIT_STAY";
    groupCode?: string;
    segmentIndex?: number;
    segmentTotal?: number;
    extras?: Partial<BookingExtras>;
    guests?: number;
    totalStayDaysOverride?: number;
    notes?: string;
  }) => {
    const u = umbrellaByCode.get(params.code);
    if (!u) return;
    const guest = GUEST_DIRECTORY[params.guestIdx % GUEST_DIRECTORY.length];
    const extras: BookingExtras = {
      ...DEFAULT_EXTRAS,
      ...params.extras,
    };
    const pricing = calculateBookingPrice(
      u,
      params.startDate,
      params.endDate,
      extras,
      params.totalStayDaysOverride
    );

    const id = `bk-${String(seq).padStart(3, "0")}`;
    const groupCode = params.groupCode ?? `DP-${2026}-${1000 + seq}`;
    seq++;

    bookings.push({
      id,
      groupCode,
      umbrellaId: u.id,
      umbrellaCode: u.code,
      umbrellaNumber: u.number,
      row: u.row,
      customerName: guest.name,
      customerEmail: guest.email,
      customerPhone: guest.phone,
      guests: params.guests ?? 2,
      startDate: params.startDate,
      endDate: params.endDate,
      totalCents: pricing.totalCents,
      paymentStatus: params.paymentStatus ?? "PAID",
      kind: params.kind ?? "STANDARD",
      segmentIndex: params.segmentIndex ?? 1,
      segmentTotal: params.segmentTotal ?? 1,
      extras,
      notes: params.notes,
      privacyAccepted: true,
      createdAt: new Date(Date.now() - seq * 3_600_000).toISOString(),
    });
  };

  // 1) Seed 32 active bookings around TODAY (so Admin KPIs, today's occupancy,
  //    monthly charts, and public map default dates are immediately rich & realistic)
  const currentPeriodCodes = [
    "A01", "A02", "A05", "A06", "A08", "A10", "A11",
    "B01", "B03", "B04", "B07", "B09", "B10", "B12",
    "C02", "C04", "C05", "C08", "C09", "C11",
    "D01", "D03", "D06", "D07", "D10", "D12",
    "E02", "E04", "E06", "E08", "E09",
  ];

  currentPeriodCodes.forEach((code, idx) => {
    const offsetStart = -((idx % 5) + 1);
    const duration = 5 + (idx % 8); // 5 to 12 days spanning across today
    pushBooking({
      code,
      guestIdx: idx,
      startDate: addDaysIso(today, offsetStart),
      endDate: addDaysIso(today, offsetStart + duration),
      paymentStatus: idx % 5 === 0 ? "PENDING" : "PAID",
      guests: 2 + (idx % 3),
      extras: {
        extraLounger: idx % 4 === 0 ? 1 : 0,
        directorChair: idx % 6 === 0 ? 1 : 0,
        changingCabin: idx % 5 === 0,
        parkingSpot: idx % 3 === 0,
      },
      notes: idx % 7 === 0 ? "Arrivo previsto entro le ore 09:30" : undefined,
    });
  });

  // Add 3 active Split-Stay bookings spanning TODAY so Admin KPI "Prenotazioni Split-Stay attive" is live
  const activeSplitPairs: Array<[string, string, number]> = [
    ["A03", "A04", 3],
    ["B05", "B06", 8],
    ["C06", "C07", 14],
  ];

  activeSplitPairs.forEach(([c1, c2, gIdx], idx) => {
    const gCode = `DP-SPLIT-${901 + idx}`;
    const s1Start = addDaysIso(today, -2);
    const s1End = addDaysIso(today, 1);
    const s2Start = addDaysIso(today, 2);
    const s2End = addDaysIso(today, 5);
    const totalDays = countDaysInclusive(s1Start, s2End);

    pushBooking({
      code: c1,
      guestIdx: gIdx,
      startDate: s1Start,
      endDate: s1End,
      kind: "SPLIT_STAY",
      groupCode: gCode,
      segmentIndex: 1,
      segmentTotal: 2,
      totalStayDaysOverride: totalDays,
      extras: { parkingSpot: true },
      notes: `Split-Stay segmento 1/2 (cambio su ${c2})`,
    });

    pushBooking({
      code: c2,
      guestIdx: gIdx,
      startDate: s2Start,
      endDate: s2End,
      kind: "SPLIT_STAY",
      groupCode: gCode,
      segmentIndex: 2,
      segmentTotal: 2,
      totalStayDaysOverride: totalDays,
      extras: { parkingSpot: true },
      notes: `Split-Stay segmento 2/2 (proveniente da ${c1})`,
    });
  });

  // Add historical bookings from 12-20 days ago for richer weekly/monthly Recharts trends & per-umbrella history
  const historicalCodes = ["A01", "A04", "A07", "B02", "B08", "C01", "C10", "D05", "E01", "E07"];
  historicalCodes.forEach((code, idx) => {
    pushBooking({
      code,
      guestIdx: idx + 5,
      startDate: addDaysIso(today, -18 + (idx % 4)),
      endDate: addDaysIso(today, -10 + (idx % 3)),
      paymentStatus: "PAID",
      extras: { changingCabin: idx % 2 === 0 },
    });
  });

  // 2) Peak August Scenario (10–17 Agosto 2027) engineered for instant Split-Stay demonstration!
  //    During 2027-08-10..2027-08-17:
  //    - 0 single umbrellas are continuously free for all 8 days
  //    - Complementary Split-Stay pairs ARE free:
  //        * A04 (free 10-13 Ago) + A05 (free 14-17 Ago) -> VIP Row 1 adjacent!
  //        * B11 (free 10-13 Ago) + B12 (free 14-17 Ago) -> Standard Row 2 adjacent!
  //        * C03 (free 10-14 Ago) + C04 (free 15-17 Ago) -> Standard Row 3 adjacent!
  //        * D07 (free 10-12 Ago) + D08 (free 13-15 Ago) + D09 (free 16-17 Ago) -> 3-station Relax Row 4!
  const augustYear = Number(today.slice(0, 4)) + (today.slice(5, 7) >= "09" ? 1 : 0);
  const aug = (day: number) => `${augustYear}-08-${String(day).padStart(2, "0")}`;

  const specialAugustWindows: Record<string, Array<[number, number]>> = {
    // Pair 1: A04 free 10..13, A05 free 14..17
    A04: [[14, 21]],
    A05: [[7, 13]],
    // Pair 2: B11 free 10..13, B12 free 14..17
    B11: [[14, 20]],
    B12: [[8, 13]],
    // Pair 3: C03 free 10..14, C04 free 15..17
    C03: [[15, 22]],
    C04: [[7, 14]],
    // Triplet 4: D07 free 10..12, D08 free 13..15, D09 free 16..17
    D07: [[13, 19]],
    D08: [
      [8, 12],
      [16, 21],
    ],
    D09: [[9, 15]],
  };

  umbrellas.forEach((u, idx) => {
    if (u.isBlocked) return;
    const custom = specialAugustWindows[u.code];
    if (custom) {
      custom.forEach(([dStart, dEnd], wIdx) => {
        pushBooking({
          code: u.code,
          guestIdx: idx + wIdx,
          startDate: aug(dStart),
          endDate: aug(dEnd),
          paymentStatus: "PAID",
          extras: {
            parkingSpot: u.row <= 2,
            changingCabin: u.row === 1,
          },
        });
      });
    } else {
      // Full/overlapping peak week booking ensuring no single umbrella is continuously free 10..17 Ago
      const sDay = 8 + (idx % 4); // starts Aug 8, 9, 10, or 11
      const eDay = 16 + (idx % 4); // ends Aug 16, 17, 18, or 19 (always overlaps central days 11..16)
      pushBooking({
        code: u.code,
        guestIdx: idx,
        startDate: aug(sDay),
        endDate: aug(eDay),
        paymentStatus: idx % 6 === 0 ? "PENDING" : "PAID",
        extras: {
          extraLounger: idx % 5 === 0 ? 1 : 0,
          parkingSpot: idx % 3 === 0,
        },
      });
    }
  });

  return {
    version: DB_VERSION,
    seededReferenceDate: today,
    umbrellas,
    bookings,
  };
}

let memoryCache: DatabaseState | null = null;
let writeQueue: Promise<void> = Promise.resolve();

export async function getDatabase(): Promise<DatabaseState> {
  if (memoryCache) return memoryCache;

  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as DatabaseState;
    if (parsed && parsed.version === DB_VERSION && Array.isArray(parsed.umbrellas)) {
      memoryCache = parsed;
      return parsed;
    }
  } catch {
    // File does not exist yet — initialize with realistic seed
  }

  const seeded = buildSeedDatabase();
  memoryCache = seeded;
  await persistDatabase(seeded);
  return seeded;
}

async function persistDatabase(state: DatabaseState): Promise<void> {
  memoryCache = state;
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = `${DB_PATH}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(state, null, 2), "utf-8");
    await fs.rename(tmpPath, DB_PATH);
  });
  return writeQueue;
}

export function getPeakAugustDemoDates(): { startDate: string; endDate: string } {
  const today = todayIsoLocal();
  const augustYear = Number(today.slice(0, 4)) + (today.slice(5, 7) >= "09" ? 1 : 0);
  return {
    startDate: `${augustYear}-08-10`,
    endDate: `${augustYear}-08-17`,
  };
}

export async function getAvailabilityResponse(params: {
  startDate: string;
  endDate: string;
  extras?: BookingExtras;
  preferredRow?: number | null;
}): Promise<{
  startDate: string;
  endDate: string;
  totalDays: number;
  continuousAvailableCount: number;
  availability: UmbrellaAvailabilityItem[];
  splitStayProposals: SplitStayProposal[];
  peakDemoDates: { startDate: string; endDate: string };
}> {
  const db = await getDatabase();
  const extras = params.extras ?? DEFAULT_EXTRAS;
  const { days, items } = computeAvailabilityMatrix(
    db.umbrellas,
    db.bookings,
    params.startDate,
    params.endDate
  );

  const filteredForCount =
    params.preferredRow != null
      ? items.filter((i) => i.umbrella.row === params.preferredRow)
      : items;

  const continuousAvailableCount = filteredForCount.filter(
    (i) => i.isAvailableFullRange
  ).length;

  const splitStayProposals =
    days.length >= 2
      ? findSplitStayProposals(
          db.umbrellas,
          db.bookings,
          params.startDate,
          params.endDate,
          extras,
          {
            preferredRow: params.preferredRow ?? null,
            maxProposals: 4,
          }
        )
      : [];

  return {
    startDate: params.startDate,
    endDate: params.endDate,
    totalDays: days.length,
    continuousAvailableCount,
    availability: items,
    splitStayProposals,
    peakDemoDates: getPeakAugustDemoDates(),
  };
}

export async function createPublicBooking(input: PublicBookingInput): Promise<{
  groupCode: string;
  bookings: Booking[];
  serverTotalCents: number;
}> {
  const db = await getDatabase();
  const umbrellaById = new Map(db.umbrellas.map((u) => [u.id, u]));

  // Sort segments chronologically and verify contiguous / non-overlapping structure
  const sortedSegments = [...input.segments].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  for (let i = 0; i < sortedSegments.length; i++) {
    const seg = sortedSegments[i];
    const u = umbrellaById.get(seg.umbrellaId);
    if (!u) {
      throw new Error(`Postazione ${seg.umbrellaId} inesistente.`);
    }
    if (u.isBlocked) {
      throw new Error(
        `L'ombrellone ${u.code} è attualmente in manutenzione e non prenotabile.`
      );
    }

    // Check against active bookings
    const conflict = db.bookings.find(
      (b) =>
        b.umbrellaId === u.id &&
        b.paymentStatus !== "CANCELLED" &&
        rangesOverlap(b.startDate, b.endDate, seg.startDate, seg.endDate)
    );
    if (conflict) {
      throw new Error(
        `L'ombrellone ${u.code} non è più disponibile dal ${formatItalianDateShort(
          seg.startDate
        )} al ${formatItalianDateShort(seg.endDate)}.`
      );
    }

    if (i > 0) {
      const prev = sortedSegments[i - 1];
      if (seg.startDate <= prev.endDate) {
        throw new Error(
          "I segmenti della prenotazione Split-Stay non possono sovrapporsi."
        );
      }
    }
  }

  const isSplitStay = sortedSegments.length > 1;
  const overallStayDays = sortedSegments.reduce(
    (sum, seg) => sum + countDaysInclusive(seg.startDate, seg.endDate),
    0
  );

  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const groupCode = isSplitStay
    ? `DP-SMART-${randomSuffix}`
    : `DP-RES-${randomSuffix}`;

  const createdBookings: Booking[] = [];
  let serverTotalCents = 0;

  sortedSegments.forEach((seg, idx) => {
    const u = umbrellaById.get(seg.umbrellaId)!;
    const pricing = calculateBookingPrice(
      u,
      seg.startDate,
      seg.endDate,
      input.extras,
      overallStayDays
    );
    serverTotalCents += pricing.totalCents;

    const newBooking: Booking = {
      id: `bk-${Date.now()}-${idx + 1}-${Math.floor(Math.random() * 1000)}`,
      groupCode,
      umbrellaId: u.id,
      umbrellaCode: u.code,
      umbrellaNumber: u.number,
      row: u.row,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      guests: input.guests,
      startDate: seg.startDate,
      endDate: seg.endDate,
      totalCents: pricing.totalCents,
      paymentStatus: "PENDING",
      kind: isSplitStay ? "SPLIT_STAY" : "STANDARD",
      segmentIndex: idx + 1,
      segmentTotal: sortedSegments.length,
      extras: input.extras,
      notes: input.notes || undefined,
      privacyAccepted: true,
      createdAt: new Date().toISOString(),
    };

    createdBookings.push(newBooking);
  });

  // Server-side integrity check if expectedTotalCents was supplied
  if (
    typeof input.expectedTotalCents === "number" &&
    Math.abs(input.expectedTotalCents - serverTotalCents) > 2
  ) {
    throw new Error(
      "Discrepanza nel calcolo tariffario rilevata dal server. Ricarica il preventivo aggiornato."
    );
  }

  const nextState: DatabaseState = {
    ...db,
    bookings: [ ...createdBookings, ...db.bookings ],
  };

  await persistDatabase(nextState);

  return {
    groupCode,
    bookings: createdBookings,
    serverTotalCents,
  };
}

export interface AdminUmbrellaSnapshot {
  umbrella: Umbrella;
  statusOnDate: "FREE" | "OCCUPIED" | "SPLIT_STAY" | "MAINTENANCE";
  activeBookingOnDate: Booking | null;
  weekOccupancyDays: number; // out of 7 days starting selectedDate
  allBookings: Booking[];
  metrics: {
    occupiedDaysSeason: number;
    revenueCentsSeason: number;
    occupancyRatePercent: number;
  };
}

export interface AdminDashboardPayload {
  selectedDate: string;
  peakDemoDate: string;
  kpis: {
    occupancyTodayPercent: number;
    occupiedTodayCount: number;
    totalUmbrellas: number;
    avgMonthOccupancyPercent: number;
    periodRevenueCents: number;
    revPauCents: number; // Revenue Per Available Umbrella (30-day window daily RevPAU & period RevPAU)
    dailyRevPauCents: number;
    activeSplitStayCount: number;
  };
  umbrellas: AdminUmbrellaSnapshot[];
  analytics: {
    revenueTrend: Array<{
      label: string;
      revenueEur: number;
      bookingsCount: number;
    }>;
    occupancyByRow: Array<{
      rowLabel: string;
      occupancyPercent: number;
      revenueEur: number;
    }>;
    bookingTypeDistribution: Array<{
      name: string;
      value: number;
      revenueEur: number;
    }>;
  };
}

export async function getAdminDashboardData(
  selectedDateInput?: string
): Promise<AdminDashboardPayload> {
  const db = await getDatabase();
  const selectedDate = selectedDateInput || todayIsoLocal();
  const totalUmbrellas = db.umbrellas.length; // 60
  const activeBookings = db.bookings.filter(
    (b) => b.paymentStatus !== "CANCELLED"
  );

  // 30-day period window centered around selectedDate (-14 to +15 days)
  const monthStart = addDaysIso(selectedDate, -14);
  const monthEnd = addDaysIso(selectedDate, 15);
  const monthDays = enumerateDaysInclusive(monthStart, monthEnd); // 30 days
  const weekDays = enumerateDaysInclusive(
    selectedDate,
    addDaysIso(selectedDate, 6)
  ); // 7 days

  // Pre-group bookings by umbrella
  const byUmbrella = new Map<string, Booking[]>();
  for (const b of db.bookings) {
    const list = byUmbrella.get(b.umbrellaId);
    if (list) list.push(b);
    else byUmbrella.set(b.umbrellaId, [b]);
  }

  let occupiedTodayCount = 0;
  let monthOccupiedSlotDays = 0;

  // Compute daily revenue allocation across the 30-day window
  const dailyRevenueMap = new Map<string, number>();
  for (const d of monthDays) dailyRevenueMap.set(d, 0);

  for (const b of activeBookings) {
    const bDays = countDaysInclusive(b.startDate, b.endDate);
    if (bDays <= 0) continue;
    const dailyShare = b.totalCents / bDays;
    if (rangesOverlap(b.startDate, b.endDate, monthStart, monthEnd)) {
      const overlapStart = b.startDate > monthStart ? b.startDate : monthStart;
      const overlapEnd = b.endDate < monthEnd ? b.endDate : monthEnd;
      for (const d of enumerateDaysInclusive(overlapStart, overlapEnd)) {
        dailyRevenueMap.set(d, (dailyRevenueMap.get(d) ?? 0) + dailyShare);
      }
    }
  }

  const rowOccupiedSlotDays: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  const rowRevenueCents: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  const snapshots: AdminUmbrellaSnapshot[] = db.umbrellas.map((u) => {
    const allForU = [...(byUmbrella.get(u.id) ?? [])].sort((a, b) =>
      b.startDate.localeCompare(a.startDate)
    );
    const activeForU = allForU.filter((b) => b.paymentStatus !== "CANCELLED");

    const activeBookingOnDate =
      activeForU.find(
        (b) => b.startDate <= selectedDate && selectedDate <= b.endDate
      ) ?? null;

    let statusOnDate: AdminUmbrellaSnapshot["statusOnDate"] = "FREE";
    if (u.isBlocked) {
      statusOnDate = "MAINTENANCE";
    } else if (activeBookingOnDate) {
      statusOnDate =
        activeBookingOnDate.kind === "SPLIT_STAY" ? "SPLIT_STAY" : "OCCUPIED";
      occupiedTodayCount++;
    }

    let weekOccupancyDays = 0;
    for (const wd of weekDays) {
      if (
        u.isBlocked ||
        activeForU.some((b) => b.startDate <= wd && wd <= b.endDate)
      ) {
        weekOccupancyDays++;
      }
    }

    let uMonthOccupied = 0;
    for (const md of monthDays) {
      if (activeForU.some((b) => b.startDate <= md && md <= b.endDate)) {
        uMonthOccupied++;
        monthOccupiedSlotDays++;
        rowOccupiedSlotDays[u.row]++;
      }
    }

    let occupiedDaysSeason = 0;
    let revenueCentsSeason = 0;
    for (const b of activeForU) {
      const days = countDaysInclusive(b.startDate, b.endDate);
      occupiedDaysSeason += days;
      revenueCentsSeason += b.totalCents;
      if (rangesOverlap(b.startDate, b.endDate, monthStart, monthEnd)) {
        const overlapStart = b.startDate > monthStart ? b.startDate : monthStart;
        const overlapEnd = b.endDate < monthEnd ? b.endDate : monthEnd;
        const overlapDays = countDaysInclusive(overlapStart, overlapEnd);
        rowRevenueCents[u.row] += Math.round((b.totalCents * overlapDays) / days);
      }
    }

    const occupancyRatePercent = Math.min(
      100,
      Math.round((uMonthOccupied / monthDays.length) * 100)
    );

    return {
      umbrella: u,
      statusOnDate,
      activeBookingOnDate,
      weekOccupancyDays,
      allBookings: allForU,
      metrics: {
        occupiedDaysSeason,
        revenueCentsSeason,
        occupancyRatePercent,
      },
    };
  });

  const periodRevenueCents = Math.round(
    Array.from(dailyRevenueMap.values()).reduce((a, b) => a + b, 0)
  );

  const availableUmbrellasCount = Math.max(
    1,
    db.umbrellas.filter((u) => !u.isBlocked).length
  );

  const occupancyTodayPercent = Math.round(
    (occupiedTodayCount / availableUmbrellasCount) * 100
  );

  const avgMonthOccupancyPercent = Math.round(
    (monthOccupiedSlotDays / (availableUmbrellasCount * monthDays.length)) * 100
  );

  // RevPAU (Ricavo medio per ombrellone nel periodo di 30gg e giornaliero)
  const revPauCents = Math.round(periodRevenueCents / totalUmbrellas);
  const dailyRevPauCents = Math.round(
    revPauCents / Math.max(1, monthDays.length)
  );

  // Active Split-Stay unique groups overlapping the 30-day period (or future)
  const activeSplitGroups = new Set(
    activeBookings
      .filter(
        (b) =>
          b.kind === "SPLIT_STAY" &&
          rangesOverlap(b.startDate, b.endDate, monthStart, addDaysIso(selectedDate, 30))
      )
      .map((b) => b.groupCode)
  );

  // Build 6 five-day buckets across the 30-day period for clean Recharts revenue chart
  const revenueTrend: AdminDashboardPayload["analytics"]["revenueTrend"] = [];
  for (let i = 0; i < 30; i += 5) {
    const slice = monthDays.slice(i, i + 5);
    if (slice.length === 0) continue;
    const bucketStart = slice[0];
    const bucketEnd = slice[slice.length - 1];
    const revCents = slice.reduce(
      (sum, d) => sum + (dailyRevenueMap.get(d) ?? 0),
      0
    );
    const count = activeBookings.filter((b) =>
      rangesOverlap(b.startDate, b.endDate, bucketStart, bucketEnd)
    ).length;

    revenueTrend.push({
      label: `${formatItalianDateShort(bucketStart)} – ${formatItalianDateShort(
        bucketEnd
      )}`,
      revenueEur: Math.round(revCents / 100),
      bookingsCount: count,
    });
  }

  const rowTitles: Record<number, string> = {
    1: "Fila 1 VIP",
    2: "Fila 2 Std",
    3: "Fila 3 Std",
    4: "Fila 4 Relax",
    5: "Fila 5 Relax",
  };

  const occupancyByRow = [1, 2, 3, 4, 5].map((r) => ({
    rowLabel: rowTitles[r],
    occupancyPercent: Math.min(
      100,
      Math.round((rowOccupiedSlotDays[r] / (12 * monthDays.length)) * 100)
    ),
    revenueEur: Math.round(rowRevenueCents[r] / 100),
  }));

  // Standard vs Ricerca Smart distribution (count of unique booking groups across season)
  const standardGroups = new Set<string>();
  const splitGroups = new Set<string>();
  let standardRevenueCents = 0;
  let splitRevenueCents = 0;

  for (const b of activeBookings) {
    if (b.kind === "SPLIT_STAY") {
      splitGroups.add(b.groupCode);
      splitRevenueCents += b.totalCents;
    } else if (b.kind === "STANDARD") {
      standardGroups.add(b.groupCode);
      standardRevenueCents += b.totalCents;
    }
  }

  const bookingTypeDistribution = [
    {
      name: "Prenotazione Standard",
      value: standardGroups.size,
      revenueEur: Math.round(standardRevenueCents / 100),
    },
    {
      name: "Ricerca Smart (Split-Stay)",
      value: splitGroups.size,
      revenueEur: Math.round(splitRevenueCents / 100),
    },
  ];

  return {
    selectedDate,
    peakDemoDate: getPeakAugustDemoDates().startDate,
    kpis: {
      occupancyTodayPercent,
      occupiedTodayCount,
      totalUmbrellas,
      avgMonthOccupancyPercent,
      periodRevenueCents,
      revPauCents,
      dailyRevPauCents,
      activeSplitStayCount: activeSplitGroups.size,
    },
    umbrellas: snapshots,
    analytics: {
      revenueTrend,
      occupancyByRow,
      bookingTypeDistribution,
    },
  };
}

export async function createAdminManualBooking(params: {
  umbrellaId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  guests: number;
  startDate: string;
  endDate: string;
  paymentStatus: "PAID" | "PENDING";
  extras: BookingExtras;
  notes?: string;
}): Promise<Booking> {
  const db = await getDatabase();
  const u = db.umbrellas.find((item) => item.id === params.umbrellaId);
  if (!u) throw new Error("Ombrellone non trovato.");
  if (u.isBlocked) {
    throw new Error(
      `L'ombrellone ${u.code} è bloccato per manutenzione. Sbloccalo prima di inserire prenotazioni.`
    );
  }

  const conflict = db.bookings.find(
    (b) =>
      b.umbrellaId === u.id &&
      b.paymentStatus !== "CANCELLED" &&
      rangesOverlap(b.startDate, b.endDate, params.startDate, params.endDate)
  );
  if (conflict) {
    throw new Error(
      `Conflitto date: ${u.code} è già occupato da ${conflict.customerName} (${formatItalianDateShort(
        conflict.startDate
      )} – ${formatItalianDateShort(conflict.endDate)}).`
    );
  }

  const pricing = calculateBookingPrice(
    u,
    params.startDate,
    params.endDate,
    params.extras
  );

  const newBooking: Booking = {
    id: `bk-adm-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`,
    groupCode: `DP-ADM-${Math.floor(1000 + Math.random() * 9000)}`,
    umbrellaId: u.id,
    umbrellaCode: u.code,
    umbrellaNumber: u.number,
    row: u.row,
    customerName: params.customerName,
    customerEmail: params.customerEmail,
    customerPhone: params.customerPhone,
    guests: params.guests,
    startDate: params.startDate,
    endDate: params.endDate,
    totalCents: pricing.totalCents,
    paymentStatus: params.paymentStatus,
    kind: "STANDARD",
    segmentIndex: 1,
    segmentTotal: 1,
    extras: params.extras,
    notes: params.notes || "Inserimento manuale da reception",
    privacyAccepted: true,
    createdAt: new Date().toISOString(),
  };

  await persistDatabase({
    ...db,
    bookings: [newBooking, ...db.bookings],
  });

  return newBooking;
}

export async function patchAdminBooking(params: {
  bookingId: string;
  action: "MARK_PAID" | "MOVE_UMBRELLA" | "CANCEL";
  targetUmbrellaId?: string;
}): Promise<Booking> {
  const db = await getDatabase();
  const idx = db.bookings.findIndex((b) => b.id === params.bookingId);
  if (idx === -1) throw new Error("Prenotazione non trovata.");

  const current = db.bookings[idx];
  let updated: Booking = { ...current };

  if (params.action === "MARK_PAID") {
    updated.paymentStatus = "PAID";
  } else if (params.action === "CANCEL") {
    updated.paymentStatus = "CANCELLED";
  } else if (params.action === "MOVE_UMBRELLA") {
    if (!params.targetUmbrellaId) {
      throw new Error("Seleziona il nuovo ombrellone di destinazione.");
    }
    const target = db.umbrellas.find((u) => u.id === params.targetUmbrellaId);
    if (!target) throw new Error("Ombrellone di destinazione inesistente.");
    if (target.isBlocked) {
      throw new Error(
        `L'ombrellone ${target.code} è attualmente bloccato per manutenzione.`
      );
    }

    const conflict = db.bookings.find(
      (b) =>
        b.id !== current.id &&
        b.umbrellaId === target.id &&
        b.paymentStatus !== "CANCELLED" &&
        rangesOverlap(b.startDate, b.endDate, current.startDate, current.endDate)
    );
    if (conflict) {
      throw new Error(
        `Impossibile spostare su ${target.code}: postazione già occupata da ${conflict.customerName} nelle stesse date.`
      );
    }

    const recalculated = calculateBookingPrice(
      target,
      current.startDate,
      current.endDate,
      current.extras
    );

    updated = {
      ...current,
      umbrellaId: target.id,
      umbrellaCode: target.code,
      umbrellaNumber: target.number,
      row: target.row,
      totalCents: recalculated.totalCents,
    };
  }

  const nextBookings = [...db.bookings];
  nextBookings[idx] = updated;
  await persistDatabase({
    ...db,
    bookings: nextBookings,
  });

  return updated;
}

export async function setUmbrellaMaintenance(params: {
  umbrellaId: string;
  isBlocked: boolean;
  blockReason?: string;
}): Promise<Umbrella> {
  const db = await getDatabase();
  const idx = db.umbrellas.findIndex((u) => u.id === params.umbrellaId);
  if (idx === -1) throw new Error("Ombrellone non trovato.");

  const updated: Umbrella = {
    ...db.umbrellas[idx],
    isBlocked: params.isBlocked,
    blockReason: params.isBlocked
      ? params.blockReason || "Manutenzione postazione"
      : undefined,
  };

  const nextUmbrellas = [...db.umbrellas];
  nextUmbrellas[idx] = updated;

  await persistDatabase({
    ...db,
    umbrellas: nextUmbrellas,
  });

  return updated;
}
