export type RowZone = "VIP" | "STANDARD" | "RELAX";

export type PaymentStatus = "PAID" | "PENDING" | "CANCELLED";

export type BookingKind = "STANDARD" | "SPLIT_STAY" | "MAINTENANCE";

export interface Umbrella {
  id: string;
  number: number; // 1..60
  code: string; // A01..E12
  row: 1 | 2 | 3 | 4 | 5;
  column: number; // 1..12 (central walkway between 6 and 7)
  zone: RowZone;
  zoneLabel: string;
  baseRateCents: number;
  includedItems: string[];
  isBlocked: boolean;
  blockReason?: string;
}

export interface BookingExtras {
  extraLounger: number; // 0..2 (€8/day each)
  directorChair: number; // 0..2 (€5/day each)
  changingCabin: boolean; // €12/day
  parkingSpot: boolean; // €10/day
}

export interface Booking {
  id: string;
  groupCode: string;
  umbrellaId: string;
  umbrellaCode: string;
  umbrellaNumber: number;
  row: 1 | 2 | 3 | 4 | 5;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  guests: number;
  startDate: string; // YYYY-MM-DD (inclusive first beach day)
  endDate: string; // YYYY-MM-DD (inclusive last beach day)
  totalCents: number;
  paymentStatus: PaymentStatus;
  kind: BookingKind;
  segmentIndex: number;
  segmentTotal: number;
  extras: BookingExtras;
  notes?: string;
  privacyAccepted: boolean;
  createdAt: string;
}

export interface ExtraLineItem {
  key: keyof BookingExtras;
  label: string;
  quantity: number;
  days: number;
  unitDailyCents: number;
  totalCents: number;
}

export interface PriceBreakdown {
  days: number;
  weekendDays: number;
  highSeasonDays: number;
  baseDailyRateCents: number;
  baseSubtotalCents: number;
  weekendSurchargeCents: number;
  highSeasonSurchargeCents: number;
  umbrellaGrossCents: number;
  discountPercent: 0 | 10 | 15;
  discountCents: number;
  umbrellaNetCents: number;
  extrasLines: ExtraLineItem[];
  extrasTotalCents: number;
  totalCents: number;
  vatIncludedCents: number; // Informational 22% VAT included
}

export interface SplitStaySegment {
  umbrella: Umbrella;
  startDate: string;
  endDate: string;
  days: number;
  pricing: PriceBreakdown;
}

export interface SplitStayProposal {
  id: string;
  changesCount: number; // segments.length - 1 (1 or 2)
  proximityLabel: string; // e.g. "Ombrelloni adiacenti • Stessa fila"
  sameRow: boolean;
  adjacentColumns: boolean;
  score: number;
  segments: SplitStaySegment[];
  combinedPricing: {
    totalDays: number;
    baseSubtotalCents: number;
    weekendSurchargeCents: number;
    highSeasonSurchargeCents: number;
    discountPercent: 0 | 10 | 15;
    discountCents: number;
    extrasTotalCents: number;
    totalCents: number;
    vatIncludedCents: number;
  };
}

export type UmbrellaMapStatus =
  | "FREE"
  | "OCCUPIED"
  | "SELECTED"
  | "SMART_PROPOSAL"
  | "MAINTENANCE";

export interface UmbrellaAvailabilityItem {
  umbrella: Umbrella;
  isAvailableFullRange: boolean;
  occupiedDaysCount: number;
  totalDaysCount: number;
  freeDays: string[];
  occupiedDays: string[];
}
