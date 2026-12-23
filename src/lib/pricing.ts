import {
  BookingExtras,
  ExtraLineItem,
  PriceBreakdown,
  Umbrella,
} from "@/types/beach";
import {
  enumerateDaysInclusive,
  isHighSeasonDay,
  isWeekendDay,
} from "@/lib/dates";

export const DEFAULT_EXTRAS: BookingExtras = {
  extraLounger: 0,
  directorChair: 0,
  changingCabin: false,
  parkingSpot: false,
};

export const EXTRA_PRICING_CENTS = {
  extraLounger: {
    label: "Lettino aggiuntivo",
    dailyCents: 800, // €8/gg
    description: "Lettino prendisole in alluminio con parasole regolabile",
  },
  directorChair: {
    label: "Sedia regista",
    dailyCents: 500, // €5/gg
    description: "Sedia pieghevole in legno marino e tela ecrù",
  },
  changingCabin: {
    label: "Cabina spogliatoio privata",
    dailyCents: 1200, // €12/gg
    description: "Cabina riservata con serratura, specchio e appendiabiti",
  },
  parkingSpot: {
    label: "Parcheggio riservato ombreggiato",
    dailyCents: 1000, // €10/gg
    description: "Posto auto numerato con telo ombreggiante a 40m dall'ingresso",
  },
} as const;

export function getRowBaseRateCents(row: 1 | 2 | 3 | 4 | 5): number {
  if (row === 1) return 3500; // Fila 1 VIP: €35/gg
  if (row === 2 || row === 3) return 2500; // Fila 2-3 Standard: €25/gg
  return 2000; // Fila 4-5 Relax: €20/gg
}

export function getMultiDayDiscountPercent(totalStayDays: number): 0 | 10 | 15 {
  if (totalStayDays >= 14) return 15;
  if (totalStayDays >= 7) return 10;
  return 0;
}

/**
 * Deterministic Pricing Engine shared by Client UI and Server Checkout API.
 * @param umbrella Target umbrella (determines row base rate)
 * @param startDate Inclusive YYYY-MM-DD
 * @param endDate Inclusive YYYY-MM-DD
 * @param extras Selected extras
 * @param totalStayDaysOverride Used in Split-Stay so multi-day discounts apply to total continuous stay length
 */
export function calculateBookingPrice(
  umbrella: Pick<Umbrella, "row" | "baseRateCents">,
  startDate: string,
  endDate: string,
  extras: BookingExtras = DEFAULT_EXTRAS,
  totalStayDaysOverride?: number
): PriceBreakdown {
  const dayList = enumerateDaysInclusive(startDate, endDate);
  const days = dayList.length;
  const baseDailyRateCents =
    umbrella.baseRateCents || getRowBaseRateCents(umbrella.row);

  let weekendDays = 0;
  let highSeasonDays = 0;
  let baseSubtotalCents = 0;
  let weekendSurchargeCents = 0;
  let highSeasonSurchargeCents = 0;

  for (const day of dayList) {
    baseSubtotalCents += baseDailyRateCents;
    if (isWeekendDay(day)) {
      weekendDays += 1;
      weekendSurchargeCents += Math.round(baseDailyRateCents * 0.2); // +20% weekend
    }
    if (isHighSeasonDay(day)) {
      highSeasonDays += 1;
      highSeasonSurchargeCents += Math.round(baseDailyRateCents * 0.3); // +30% Agosto
    }
  }

  const umbrellaGrossCents =
    baseSubtotalCents + weekendSurchargeCents + highSeasonSurchargeCents;

  const effectiveStayDays = totalStayDaysOverride ?? days;
  const discountPercent = getMultiDayDiscountPercent(effectiveStayDays);
  const discountCents =
    discountPercent > 0
      ? Math.round((umbrellaGrossCents * discountPercent) / 100)
      : 0;
  const umbrellaNetCents = umbrellaGrossCents - discountCents;

  const extrasLines: ExtraLineItem[] = [];

  if (extras.extraLounger > 0 && days > 0) {
    const unit = EXTRA_PRICING_CENTS.extraLounger.dailyCents;
    extrasLines.push({
      key: "extraLounger",
      label: EXTRA_PRICING_CENTS.extraLounger.label,
      quantity: extras.extraLounger,
      days,
      unitDailyCents: unit,
      totalCents: unit * extras.extraLounger * days,
    });
  }

  if (extras.directorChair > 0 && days > 0) {
    const unit = EXTRA_PRICING_CENTS.directorChair.dailyCents;
    extrasLines.push({
      key: "directorChair",
      label: EXTRA_PRICING_CENTS.directorChair.label,
      quantity: extras.directorChair,
      days,
      unitDailyCents: unit,
      totalCents: unit * extras.directorChair * days,
    });
  }

  if (extras.changingCabin && days > 0) {
    const unit = EXTRA_PRICING_CENTS.changingCabin.dailyCents;
    extrasLines.push({
      key: "changingCabin",
      label: EXTRA_PRICING_CENTS.changingCabin.label,
      quantity: 1,
      days,
      unitDailyCents: unit,
      totalCents: unit * days,
    });
  }

  if (extras.parkingSpot && days > 0) {
    const unit = EXTRA_PRICING_CENTS.parkingSpot.dailyCents;
    extrasLines.push({
      key: "parkingSpot",
      label: EXTRA_PRICING_CENTS.parkingSpot.label,
      quantity: 1,
      days,
      unitDailyCents: unit,
      totalCents: unit * days,
    });
  }

  const extrasTotalCents = extrasLines.reduce(
    (sum, item) => sum + item.totalCents,
    0
  );

  const totalCents = Math.max(0, umbrellaNetCents + extrasTotalCents);
  // 22% Italian VAT included: total - total / 1.22
  const vatIncludedCents = Math.round(totalCents - totalCents / 1.22);

  return {
    days,
    weekendDays,
    highSeasonDays,
    baseDailyRateCents,
    baseSubtotalCents,
    weekendSurchargeCents,
    highSeasonSurchargeCents,
    umbrellaGrossCents,
    discountPercent,
    discountCents,
    umbrellaNetCents,
    extrasLines,
    extrasTotalCents,
    totalCents,
    vatIncludedCents,
  };
}

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}
