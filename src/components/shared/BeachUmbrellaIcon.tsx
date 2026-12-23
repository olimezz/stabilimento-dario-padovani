import React from "react";
import { UmbrellaMapStatus } from "@/types/beach";

export type BeachUmbrellaVisualStatus = UmbrellaMapStatus | "SPLIT_STAY";

interface BeachUmbrellaIconProps {
  status: BeachUmbrellaVisualStatus;
  className?: string;
  showLoungers?: boolean;
}

const STATUS_PALETTE: Record<
  BeachUmbrellaVisualStatus,
  {
    primary: string;
    stripe: string;
    rim: string;
    finial: string;
    glow?: string;
  }
> = {
  FREE: {
    primary: "#16A34A",
    stripe: "#DCFCE7",
    rim: "#15803D",
    finial: "#14532D",
  },
  OCCUPIED: {
    primary: "#DC2626",
    stripe: "#FEE2E2",
    rim: "#B91C1C",
    finial: "#7F1D1D",
  },
  SELECTED: {
    primary: "#2563EB",
    stripe: "#DBEAFE",
    rim: "#1D4ED8",
    finial: "#1E3A8A",
    glow: "rgba(37, 99, 235, 0.35)",
  },
  SMART_PROPOSAL: {
    primary: "#D97706",
    stripe: "#FEF3C7",
    rim: "#B45309",
    finial: "#78350F",
    glow: "rgba(217, 119, 6, 0.42)",
  },
  SPLIT_STAY: {
    primary: "#D97706",
    stripe: "#FEF3C7",
    rim: "#B45309",
    finial: "#78350F",
    glow: "rgba(217, 119, 6, 0.35)",
  },
  MAINTENANCE: {
    primary: "#64748B",
    stripe: "#E2E8F0",
    rim: "#475569",
    finial: "#334155",
  },
};

/**
 * Custom coastal beach umbrella SVG icon with striped scalloped dome,
 * wooden pole, optional miniature sun loungers, and soft sand shadow.
 */
export function BeachUmbrellaIcon({
  status,
  className = "w-11 h-10",
  showLoungers = true,
}: BeachUmbrellaIconProps) {
  const colors = STATUS_PALETTE[status];

  return (
    <svg
      viewBox="0 0 64 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Active highlight halo on sand for Selected / Smart Split-Stay */}
      {colors.glow && (
        <ellipse cx="32" cy="30" rx="29" ry="23" fill={colors.glow} />
      )}

      {/* Soft cast shadow on the beach sand */}
      <ellipse cx="35" cy="48.5" rx="18" ry="4.5" fill="rgba(120, 83, 40, 0.25)" />

      {/* Subtle twin sun loungers flanking the pole */}
      {showLoungers && (
        <g opacity="0.92">
          <rect
            x="10"
            y="40.5"
            width="13"
            height="5.5"
            rx="2"
            fill="#FFFDF9"
            stroke="#B69B74"
            strokeWidth="1.2"
          />
          <rect
            x="41"
            y="40.5"
            width="13"
            height="5.5"
            rx="2"
            fill="#FFFDF9"
            stroke="#B69B74"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* Wooden umbrella pole anchored in the sand */}
      <path
        d="M32 28V48.5"
        stroke="#7C5332"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M31.3 28V47.5"
        stroke="#A4754D"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Base canopy silhouette (classic curved beach umbrella dome) */}
      <path
        d="M6 31C7.6 16.4 18.7 8 32 8C45.3 8 56.4 16.4 58 31C54.6 28.4 50.2 28.4 46.8 31C43.1 28.2 38.4 28.2 34.8 31C33.1 29.8 30.9 29.8 29.2 31C25.6 28.2 20.9 28.2 17.2 31C13.8 28.4 9.4 28.4 6 31Z"
        fill={colors.primary}
      />

      {/* Alternating coastal stripes (left-inner & right-inner panels) */}
      <path
        d="M32 8C24.2 11.2 18.8 19.2 17.2 31C20.9 28.2 25.6 28.2 29.2 31C29.8 21.8 30.8 13.8 32 8Z"
        fill={colors.stripe}
      />
      <path
        d="M32 8C39.8 11.2 45.2 19.2 46.8 31C43.1 28.2 38.4 28.2 34.8 31C34.2 21.8 33.2 13.8 32 8Z"
        fill={colors.stripe}
      />

      {/* Subtle canopy rib seams & crisp scalloped outline */}
      <path
        d="M32 8C24.2 11.2 18.8 19.2 17.2 31M32 8C39.8 11.2 45.2 19.2 46.8 31M32 8C30.8 14.5 29.8 22.4 29.2 31M32 8C33.2 14.5 34.2 22.4 34.8 31"
        stroke={colors.rim}
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      <path
        d="M6 31C7.6 16.4 18.7 8 32 8C45.3 8 56.4 16.4 58 31C54.6 28.4 50.2 28.4 46.8 31C43.1 28.2 38.4 28.2 34.8 31C33.1 29.8 30.9 29.8 29.2 31C25.6 28.2 20.9 28.2 17.2 31C13.8 28.4 9.4 28.4 6 31Z"
        stroke={colors.rim}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Top wooden finial knob */}
      <circle cx="32" cy="6.8" r="2.3" fill={colors.finial} />
    </svg>
  );
}
