import React from "react";
import { addDaysIso, todayIsoLocal } from "@/lib/dates";
import { DEFAULT_EXTRAS } from "@/lib/pricing";
import { getAvailabilityResponse } from "@/lib/store";
import { PublicBookingExperience } from "@/components/public/PublicBookingExperience";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const today = todayIsoLocal();
  const defaultStart = addDaysIso(today, 1);
  const defaultEnd = addDaysIso(today, 4);

  const initialData = await getAvailabilityResponse({
    startDate: defaultStart,
    endDate: defaultEnd,
    extras: DEFAULT_EXTRAS,
    preferredRow: null,
  });

  return <PublicBookingExperience initialData={initialData} />;
}
