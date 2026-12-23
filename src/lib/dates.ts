const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function parseIsoDateUTC(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatIsoDateUTC(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysIso(iso: string, deltaDays: number): string {
  const dt = parseIsoDateUTC(iso);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatIsoDateUTC(dt);
}

export function countDaysInclusive(startDate: string, endDate: string): number {
  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) return 0;
  if (endDate < startDate) return 0;
  const msPerDay = 86_400_000;
  const start = parseIsoDateUTC(startDate).getTime();
  const end = parseIsoDateUTC(endDate).getTime();
  return Math.round((end - start) / msPerDay) + 1;
}

export function enumerateDaysInclusive(
  startDate: string,
  endDate: string,
  maxDays = 62
): string[] {
  const count = countDaysInclusive(startDate, endDate);
  if (count <= 0 || count > maxDays) return [];
  const days: string[] = [];
  for (let i = 0; i < count; i++) {
    days.push(addDaysIso(startDate, i));
  }
  return days;
}

export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

export function isWeekendDay(iso: string): boolean {
  const day = parseIsoDateUTC(iso).getUTCDay();
  return day === 0 || day === 6; // Sunday or Saturday
}

export function isHighSeasonDay(iso: string): boolean {
  const month = Number(iso.slice(5, 7));
  return month === 8; // Agosto (+30% Alta Stagione)
}

const MONTHS_SHORT_IT = [
  "Gen",
  "Feb",
  "Mar",
  "Apr",
  "Mag",
  "Giu",
  "Lug",
  "Ago",
  "Set",
  "Ott",
  "Nov",
  "Dic",
];

const MONTHS_FULL_IT = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
];

export function formatItalianDateShort(iso: string, withYear = false): string {
  if (!isValidIsoDate(iso)) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  const base = `${d} ${MONTHS_SHORT_IT[m - 1]}`;
  return withYear ? `${base} ${y}` : base;
}

export function formatItalianDateFull(iso: string): string {
  if (!isValidIsoDate(iso)) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS_FULL_IT[m - 1]} ${y}`;
}
