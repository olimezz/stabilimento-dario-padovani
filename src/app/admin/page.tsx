import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/auth";
import { todayIsoLocal } from "@/lib/dates";
import { getAdminDashboardData } from "@/lib/store";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard Gestionale | Stabilimento Balneare Dario Padovani",
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token);

  if (!session) {
    redirect("/admin/login");
  }

  const initialPayload = await getAdminDashboardData(todayIsoLocal());
  return <AdminDashboardClient initialPayload={initialPayload} />;
}
