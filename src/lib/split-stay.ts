import {
  Booking,
  BookingExtras,
  SplitStayProposal,
  SplitStaySegment,
  Umbrella,
  UmbrellaAvailabilityItem,
} from "@/types/beach";
import { enumerateDaysInclusive, rangesOverlap } from "@/lib/dates";
import {
  calculateBookingPrice,
  DEFAULT_EXTRAS,
  getMultiDayDiscountPercent,
} from "@/lib/pricing";

export function computeAvailabilityMatrix(
  umbrellas: Umbrella[],
  bookings: Booking[],
  startDate: string,
  endDate: string
): {
  days: string[];
  items: UmbrellaAvailabilityItem[];
  freeRunMatrix: number[][];
} {
  const days = enumerateDaysInclusive(startDate, endDate);
  const D = days.length;

  const activeBookings = bookings.filter(
    (b) =>
      b.paymentStatus !== "CANCELLED" &&
      rangesOverlap(b.startDate, b.endDate, startDate, endDate)
  );

  const bookingsByUmbrella = new Map<string, Booking[]>();
  for (const b of activeBookings) {
    const arr = bookingsByUmbrella.get(b.umbrellaId);
    if (arr) arr.push(b);
    else bookingsByUmbrella.set(b.umbrellaId, [b]);
  }

  const items: UmbrellaAvailabilityItem[] = [];
  const freeRunMatrix: number[][] = [];

  for (let uIdx = 0; uIdx < umbrellas.length; uIdx++) {
    const u = umbrellas[uIdx];
    const uBookings = bookingsByUmbrella.get(u.id) ?? [];
    const freeDays: string[] = [];
    const occupiedDays: string[] = [];
    const isFreeDay: boolean[] = new Array(D).fill(false);

    for (let d = 0; d < D; d++) {
      const dayIso = days[d];
      if (u.isBlocked) {
        occupiedDays.push(dayIso);
        continue;
      }
      const occupied = uBookings.some(
        (b) => b.startDate <= dayIso && dayIso <= b.endDate
      );
      if (occupied) {
        occupiedDays.push(dayIso);
      } else {
        freeDays.push(dayIso);
        isFreeDay[d] = true;
      }
    }

    const runs = new Array<number>(D).fill(0);
    for (let d = D - 1; d >= 0; d--) {
      runs[d] = isFreeDay[d] ? 1 + (d + 1 < D ? runs[d + 1] : 0) : 0;
    }
    freeRunMatrix.push(runs);

    items.push({
      umbrella: u,
      isAvailableFullRange: D > 0 && freeDays.length === D,
      occupiedDaysCount: occupiedDays.length,
      totalDaysCount: D,
      freeDays,
      occupiedDays,
    });
  }

  return { days, items, freeRunMatrix };
}

function physicalDistanceCost(a: Umbrella, b: Umbrella): number {
  const rowDiff = Math.abs(a.row - b.row);
  const colDiff = Math.abs(a.column - b.column);
  const crossesWalkway = (a.column <= 6) !== (b.column <= 6);
  // Prioritize staying in the exact same row and adjacent columns
  return rowDiff * 5.0 + colDiff * 1.0 + (crossesWalkway ? 1.4 : 0);
}

function describeProximity(umbrellas: Umbrella[]): {
  label: string;
  sameRow: boolean;
  adjacentColumns: boolean;
} {
  const rows = new Set(umbrellas.map((u) => u.row));
  const sameRow = rows.size === 1;
  let allAdjacent = sameRow;
  for (let i = 0; i + 1 < umbrellas.length; i++) {
    if (Math.abs(umbrellas[i].column - umbrellas[i + 1].column) !== 1) {
      allAdjacent = false;
    }
  }

  if (sameRow && allAdjacent) {
    return {
      label: `Postazioni adiacenti • Stessa Fila ${umbrellas[0].row}`,
      sameRow: true,
      adjacentColumns: true,
    };
  }
  if (sameRow) {
    return {
      label: `Stessa Fila ${umbrellas[0].row} • Spostamento minimo`,
      sameRow: true,
      adjacentColumns: false,
    };
  }
  const maxRowGap = Math.max(
    ...umbrellas.slice(1).map((u, idx) => Math.abs(u.row - umbrellas[idx].row))
  );
  if (maxRowGap <= 1) {
    return {
      label: "File contigue • Vicinanza ottimizzata",
      sameRow: false,
      adjacentColumns: false,
    };
  }
  return {
    label: "Copertura garantita 100% periodo",
    sameRow: false,
    adjacentColumns: false,
  };
}

function buildProposal(
  id: string,
  segmentSpecs: Array<{ umbrella: Umbrella; startDate: string; endDate: string }>,
  totalDays: number,
  extras: BookingExtras,
  score: number
): SplitStayProposal {
  const segments: SplitStaySegment[] = segmentSpecs.map((spec) => {
    const pricing = calculateBookingPrice(
      spec.umbrella,
      spec.startDate,
      spec.endDate,
      extras,
      totalDays
    );
    return {
      umbrella: spec.umbrella,
      startDate: spec.startDate,
      endDate: spec.endDate,
      days: pricing.days,
      pricing,
    };
  });

  const baseSubtotalCents = segments.reduce(
    (s, seg) => s + seg.pricing.baseSubtotalCents,
    0
  );
  const weekendSurchargeCents = segments.reduce(
    (s, seg) => s + seg.pricing.weekendSurchargeCents,
    0
  );
  const highSeasonSurchargeCents = segments.reduce(
    (s, seg) => s + seg.pricing.highSeasonSurchargeCents,
    0
  );
  const discountCents = segments.reduce(
    (s, seg) => s + seg.pricing.discountCents,
    0
  );
  const extrasTotalCents = segments.reduce(
    (s, seg) => s + seg.pricing.extrasTotalCents,
    0
  );
  const totalCents = segments.reduce(
    (s, seg) => s + seg.pricing.totalCents,
    0
  );
  const vatIncludedCents = Math.round(totalCents - totalCents / 1.22);

  const proximity = describeProximity(segments.map((s) => s.umbrella));

  return {
    id,
    changesCount: segments.length - 1,
    proximityLabel: proximity.label,
    sameRow: proximity.sameRow,
    adjacentColumns: proximity.adjacentColumns,
    score,
    segments,
    combinedPricing: {
      totalDays,
      baseSubtotalCents,
      weekendSurchargeCents,
      highSeasonSurchargeCents,
      discountPercent: getMultiDayDiscountPercent(totalDays),
      discountCents,
      extrasTotalCents,
      totalCents,
      vatIncludedCents,
    },
  };
}

/**
 * Ricerca Smart (Split-Stay) Algorithm
 * Finds optimal combinations of 2 or 3 umbrellas covering 100% of [startDate..endDate],
 * strictly prioritizing:
 *   1. Minimum number of umbrella changes (1 change preferred over 2 changes)
 *   2. Maximum physical proximity (same row & adjacent umbrellas first)
 *   3. Balanced segment lengths
 */
export function findSplitStayProposals(
  umbrellas: Umbrella[],
  bookings: Booking[],
  startDate: string,
  endDate: string,
  extras: BookingExtras = DEFAULT_EXTRAS,
  options?: {
    preferredRow?: number | null;
    maxProposals?: number;
  }
): SplitStayProposal[] {
  const maxProposals = options?.maxProposals ?? 4;
  const preferredRow = options?.preferredRow ?? null;

  const pool =
    preferredRow !== null
      ? umbrellas.filter((u) => u.row === preferredRow)
      : umbrellas;

  const result = runSplitStayOnPool(
    pool,
    bookings,
    startDate,
    endDate,
    extras,
    maxProposals
  );

  // If filtering to a single row yielded no 100% Split-Stay coverage, expand to full beach
  if (result.length === 0 && preferredRow !== null) {
    return runSplitStayOnPool(
      umbrellas,
      bookings,
      startDate,
      endDate,
      extras,
      maxProposals
    );
  }

  return result;
}

function runSplitStayOnPool(
  umbrellas: Umbrella[],
  bookings: Booking[],
  startDate: string,
  endDate: string,
  extras: BookingExtras,
  maxProposals: number
): SplitStayProposal[] {
  const { days, freeRunMatrix } = computeAvailabilityMatrix(
    umbrellas,
    bookings,
    startDate,
    endDate
  );
  const D = days.length;
  const U = umbrellas.length;
  if (D < 2 || U < 2) return [];

  interface RawCandidate {
    umbrellaIndices: number[];
    splitPoints: number[]; // indices in days[] where changes occur
    score: number;
  }

  // 1) Search all 2-umbrella combinations (1 change)
  const bestTwoSegmentByPair = new Map<string, RawCandidate>();

  for (let s = 1; s < D; s++) {
    const balancePenalty = Math.abs(s - D / 2) * 0.12;
    const validFirst: number[] = [];
    const validSecond: number[] = [];

    for (let u = 0; u < U; u++) {
      // Exclude umbrellas that are already free for the entire D days so Split-Stay proposes true complementary splits
      if (freeRunMatrix[u][0] >= s && freeRunMatrix[u][0] < D) {
        validFirst.push(u);
      }
      if (freeRunMatrix[u][s] >= D - s && freeRunMatrix[u][0] < D) {
        validSecond.push(u);
      }
    }

    for (const u1 of validFirst) {
      for (const u2 of validSecond) {
        if (u1 === u2) continue;
        const dist = physicalDistanceCost(umbrellas[u1], umbrellas[u2]);
        // Tier 100 = 1 change
        const score = 100 + dist + balancePenalty;
        const key = `${u1}-${u2}`;
        const prev = bestTwoSegmentByPair.get(key);
        if (!prev || score < prev.score) {
          bestTwoSegmentByPair.set(key, {
            umbrellaIndices: [u1, u2],
            splitPoints: [s],
            score,
          });
        }
      }
    }
  }

  const candidates: RawCandidate[] = Array.from(bestTwoSegmentByPair.values());

  // 2) Search 3-umbrella combinations (2 changes) if needed or as supplemental options
  if (D >= 3 && candidates.length < maxProposals) {
    const bestThreeByTriplet = new Map<string, RawCandidate>();

    for (let s1 = 1; s1 < D - 1; s1++) {
      const validFirst: number[] = [];
      for (let u = 0; u < U; u++) {
        if (freeRunMatrix[u][0] >= s1 && freeRunMatrix[u][0] < D) {
          validFirst.push(u);
        }
      }
      if (validFirst.length === 0) continue;

      for (let s2 = s1 + 1; s2 < D; s2++) {
        const validMid: number[] = [];
        const validLast: number[] = [];
        for (let u = 0; u < U; u++) {
          if (freeRunMatrix[u][s1] >= s2 - s1 && freeRunMatrix[u][0] < D) {
            validMid.push(u);
          }
          if (freeRunMatrix[u][s2] >= D - s2 && freeRunMatrix[u][0] < D) {
            validLast.push(u);
          }
        }
        if (validMid.length === 0 || validLast.length === 0) continue;

        const idealLen = D / 3;
        const balancePenalty =
          (Math.abs(s1 - idealLen) + Math.abs(s2 - 2 * idealLen)) * 0.1;

        for (const u2 of validMid) {
          // Pick top 4 closest u1 and u3 for speed
          const sortedU1 = validFirst
            .filter((u1) => u1 !== u2)
            .sort(
              (a, b) =>
                physicalDistanceCost(umbrellas[a], umbrellas[u2]) -
                physicalDistanceCost(umbrellas[b], umbrellas[u2])
            )
            .slice(0, 4);

          const sortedU3 = validLast
            .filter((u3) => u3 !== u2)
            .sort(
              (a, b) =>
                physicalDistanceCost(umbrellas[u2], umbrellas[a]) -
                physicalDistanceCost(umbrellas[u2], umbrellas[b])
            )
            .slice(0, 4);

          for (const u1 of sortedU1) {
            for (const u3 of sortedU3) {
              const dist =
                physicalDistanceCost(umbrellas[u1], umbrellas[u2]) +
                physicalDistanceCost(umbrellas[u2], umbrellas[u3]);
              // Tier 200 = 2 changes (always strictly ranked after 1-change options)
              const score = 200 + dist + balancePenalty;
              const key = `${u1}-${u2}-${u3}`;
              const prev = bestThreeByTriplet.get(key);
              if (!prev || score < prev.score) {
                bestThreeByTriplet.set(key, {
                  umbrellaIndices: [u1, u2, u3],
                  splitPoints: [s1, s2],
                  score,
                });
              }
            }
          }
        }
      }
    }

    candidates.push(...bestThreeByTriplet.values());
  }

  candidates.sort((a, b) => a.score - b.score);

  // Deduplicate symmetric/overlapping umbrella sets so top choices showcase distinct stations
  const selected: RawCandidate[] = [];
  const usedPrimarySignatures = new Set<string>();

  for (const cand of candidates) {
    const unorderedSig = [...cand.umbrellaIndices].sort((a, b) => a - b).join("_");
    if (usedPrimarySignatures.has(unorderedSig)) continue;
    usedPrimarySignatures.add(unorderedSig);
    selected.push(cand);
    if (selected.length >= maxProposals) break;
  }

  return selected.map((cand, idx) => {
    const bounds = [0, ...cand.splitPoints, D];
    const specs = cand.umbrellaIndices.map((uIdx, segIdx) => ({
      umbrella: umbrellas[uIdx],
      startDate: days[bounds[segIdx]],
      endDate: days[bounds[segIdx + 1] - 1],
    }));

    const codeLabel = specs.map((s) => s.umbrella.code).join("-");
    return buildProposal(
      `split-${idx + 1}-${codeLabel}`,
      specs,
      D,
      extras,
      Number(cand.score.toFixed(2))
    );
  });
}
