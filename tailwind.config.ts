import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          DEFAULT: "#FAF8F5",
          warm: "#F3EFE8",
          border: "#E8E2D9",
          muted: "#DDD5C7",
        },
        adriatic: {
          DEFAULT: "#0F3D5E",
          light: "#195682",
          dark: "#09263B",
          soft: "#E7EFF6",
        },
        terracotta: {
          DEFAULT: "#D97736",
          hover: "#C06427",
          soft: "#FDF1E8",
        },
        umbrella: {
          free: "#16A34A",
          occupied: "#DC2626",
          selected: "#2563EB",
          smart: "#D97706",
          maintenance: "#64748B",
        },
      },
      fontFamily: {
        serif: [
          '"Playfair Display"',
          '"Fraunces"',
          "Iowan Old Style",
          "Georgia",
          "serif",
        ],
        sans: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
      },
      boxShadow: {
        coastal: "0 10px 30px -12px rgba(15, 61, 94, 0.10)",
        "coastal-lg": "0 20px 45px -15px rgba(15, 61, 94, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
