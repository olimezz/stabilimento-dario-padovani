"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminDashboardPayload } from "@/lib/store";

const PIE_COLORS = ["#0A4F96", "#FCA311"];

export function AdminAnalyticsCharts({
  analytics,
}: {
  analytics: AdminDashboardPayload["analytics"];
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 1. Andamento Ricavi Periodo (30gg in bucket da 5gg) */}
      <div className="lg:col-span-5 rounded-3xl border border-sand-border bg-white p-5 sm:p-6 shadow-coastal">
        <span className="text-[11px] font-bold uppercase tracking-wider text-adriatic-light">
          Revenue Analytics
        </span>
        <h3 className="font-serif text-lg sm:text-xl text-adriatic">
          Andamento Ricavi Periodo (€)
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Distribuzione ricavi maturati su finestra mobile di 30 giorni
        </p>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={analytics.revenueTrend}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0A4F96" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0A4F96" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#D8E7F5" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#475569" }}
                interval={0}
                angle={-12}
                textAnchor="end"
                height={42}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#475569" }}
                tickFormatter={(v) => `€${v}`}
              />
              <Tooltip
                formatter={(value: number) => [`€${value}`, "Ricavi"]}
                contentStyle={{
                  borderRadius: "12px",
                  borderColor: "#E8E2D9",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenueEur"
                stroke="#0A4F96"
                strokeWidth={2.5}
                fill="url(#revGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Occupazione % per Fila */}
      <div className="lg:col-span-4 rounded-3xl border border-sand-border bg-white p-5 sm:p-6 shadow-coastal">
        <span className="text-[11px] font-bold uppercase tracking-wider text-adriatic-light">
          Performance Zone Spiaggia
        </span>
        <h3 className="font-serif text-lg sm:text-xl text-adriatic">
          Occupazione Media per Fila (%)
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Confronto saturazione tra Fila 1 VIP, Standard e Relax
        </p>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={analytics.occupancyByRow}
              margin={{ top: 10, right: 8, left: -16, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#D8E7F5" />
              <XAxis dataKey="rowLabel" tick={{ fontSize: 11, fill: "#475569" }} />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: "#475569" }}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                formatter={(value: number) => [`${value}%`, "Occupazione"]}
                contentStyle={{
                  borderRadius: "12px",
                  borderColor: "#D8E7F5",
                  fontSize: "12px",
                }}
              />
              <Bar
                dataKey="occupancyPercent"
                fill="#0077B6"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Standard vs Ricerca Smart (Split-Stay) */}
      <div className="lg:col-span-3 rounded-3xl border border-sand-border bg-white p-5 sm:p-6 shadow-coastal flex flex-col justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-umbrella-smart">
            Conversion Engine
          </span>
          <h3 className="font-serif text-lg sm:text-xl text-adriatic">
            Standard vs Split-Stay
          </h3>
          <p className="text-xs text-slate-500 mb-2">
            Impatto della Ricerca Smart sulle prenotazioni stagionali
          </p>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={analytics.bookingTypeDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={44}
                outerRadius={70}
                paddingAngle={3}
              >
                {analytics.bookingTypeDistribution.map((entry, idx) => (
                  <Cell
                    key={entry.name}
                    fill={PIE_COLORS[idx % PIE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [`${value} soggiorni`, "Totale"]}
                contentStyle={{
                  borderRadius: "12px",
                  borderColor: "#E8E2D9",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-sand-border text-xs">
          {analytics.bookingTypeDistribution.map((item, idx) => (
            <div key={item.name} className="rounded-xl bg-sand p-2.5">
              <span className="text-[10px] text-slate-500 block truncate">
                {idx === 0 ? "Standard" : "Split-Stay"}
              </span>
              <strong className="text-adriatic text-sm">
                €{item.revenueEur.toLocaleString("it-IT")}
              </strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
