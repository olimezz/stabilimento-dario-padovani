import { z } from "zod";
import { countDaysInclusive, isValidIsoDate } from "@/lib/dates";

/**
 * Sanitizes free-text user input against XSS / HTML tag / script URI injection.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const bookingExtrasSchema = z.object({
  extraLounger: z.number().int().min(0).max(2).default(0),
  directorChair: z.number().int().min(0).max(2).default(0),
  changingCabin: z.boolean().default(false),
  parkingSpot: z.boolean().default(false),
});

export const bookingSegmentInputSchema = z
  .object({
    umbrellaId: z
      .string()
      .trim()
      .regex(/^umb-\d{2}$/, "Identificativo ombrellone non valido"),
    startDate: z
      .string()
      .trim()
      .refine(isValidIsoDate, "Data di check-in non valida"),
    endDate: z
      .string()
      .trim()
      .refine(isValidIsoDate, "Data di check-out non valida"),
  })
  .refine((seg) => seg.endDate >= seg.startDate, {
    message: "La data di fine deve essere uguale o successiva alla data di inizio",
    path: ["endDate"],
  })
  .refine((seg) => countDaysInclusive(seg.startDate, seg.endDate) <= 45, {
    message: "La durata massima prenotabile online è di 45 giorni",
    path: ["endDate"],
  });

export const publicBookingSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Inserisci nome e cognome (minimo 2 caratteri)")
    .max(90, "Nome troppo lungo")
    .transform(sanitizeText),
  customerEmail: z
    .string()
    .trim()
    .email("Inserisci un indirizzo email valido")
    .max(120)
    .transform((v) => v.toLowerCase()),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Inserisci un recapito telefonico valido")
    .max(25, "Numero telefonico troppo lungo")
    .regex(/^[+\d\s().-]+$/, "Formato telefono non valido"),
  guests: z.number().int().min(1).max(6).default(2),
  segments: z
    .array(bookingSegmentInputSchema)
    .min(1, "Seleziona almeno un ombrellone")
    .max(3, "Massimo 3 segmenti per prenotazione Split-Stay"),
  extras: bookingExtrasSchema,
  notes: z
    .string()
    .max(400, "Note troppo lunghe (max 400 caratteri)")
    .optional()
    .default("")
    .transform((v) => sanitizeText(v)),
  privacyAccepted: z.boolean().refine((val) => val === true, {
    message:
      "È obbligatorio prendere visione e accettare la Privacy Policy prima di inviare la prenotazione.",
  }),
  // Anti-spam hidden honeypot field (must remain empty)
  websiteHoneypot: z.string().max(200).optional().default(""),
  expectedTotalCents: z.number().int().nonnegative().optional(),
});

export type PublicBookingInput = z.infer<typeof publicBookingSchema>;

export const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Inserisci un'email amministratore valida")
    .max(120)
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(6, "La password deve contenere almeno 6 caratteri")
    .max(128),
  websiteHoneypot: z.string().max(200).optional().default(""),
});

export const adminManualBookingSchema = z
  .object({
    umbrellaId: z.string().regex(/^umb-\d{2}$/),
    customerName: z.string().trim().min(2).max(90).transform(sanitizeText),
    customerEmail: z
      .string()
      .trim()
      .email("Email non valida")
      .max(120)
      .transform((v) => v.toLowerCase()),
    customerPhone: z
      .string()
      .trim()
      .min(6)
      .max(25)
      .regex(/^[+\d\s().-]+$/, "Telefono non valido"),
    guests: z.number().int().min(1).max(6).default(2),
    startDate: z.string().refine(isValidIsoDate),
    endDate: z.string().refine(isValidIsoDate),
    paymentStatus: z.enum(["PAID", "PENDING"]).default("PAID"),
    extras: bookingExtrasSchema.default({
      extraLounger: 0,
      directorChair: 0,
      changingCabin: false,
      parkingSpot: false,
    }),
    notes: z
      .string()
      .max(400)
      .optional()
      .default("")
      .transform((v) => sanitizeText(v)),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: "La data di fine non può precedere la data di inizio",
    path: ["endDate"],
  });

export const adminPatchBookingSchema = z.object({
  bookingId: z.string().min(3).max(80),
  action: z.enum(["MARK_PAID", "MOVE_UMBRELLA", "CANCEL"]),
  targetUmbrellaId: z
    .string()
    .regex(/^umb-\d{2}$/)
    .optional(),
});

export const adminMaintenanceSchema = z.object({
  umbrellaId: z.string().regex(/^umb-\d{2}$/),
  isBlocked: z.boolean(),
  blockReason: z
    .string()
    .max(160)
    .optional()
    .default("Manutenzione ordinaria postazione")
    .transform((v) => sanitizeText(v)),
});

export const contactInquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Inserisci il tuo nome (minimo 2 caratteri)")
    .max(90)
    .transform(sanitizeText),
  email: z
    .string()
    .trim()
    .email("Inserisci un indirizzo email valido")
    .max(120)
    .transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .trim()
    .max(25)
    .optional()
    .default("")
    .refine((v) => v === "" || /^[+\d\s().-]+$/.test(v), "Numero non valido"),
  message: z
    .string()
    .trim()
    .min(10, "Scrivi un messaggio di almeno 10 caratteri")
    .max(800, "Messaggio troppo lungo (max 800 caratteri)")
    .transform(sanitizeText),
  privacyAccepted: z.boolean().refine((v) => v === true, {
    message: "Devi accettare la Privacy Policy per inviare la richiesta.",
  }),
  websiteHoneypot: z.string().max(200).optional().default(""),
});

