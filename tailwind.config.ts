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
        // Exact palette from newdariopadovani.com
        sand: {
          DEFAULT: "#F8FBFF", // --color-bg-light
          warm: "#EDF5FD",
          border: "#D8E7F5",
          muted: "#BBD5EC",
        },
        adriatic: {
          DEFAULT: "#0A4F96", // --color-primary (Blu principale)
          light: "#0077B6", // --color-secondary (Blu chiaro)
          dark: "#0D47A1", // Footer wave & institutional blue
          soft: "#EBF5FF",
        },
        terracotta: {
          DEFAULT: "#FCA311", // --color-accent (Giallo/Arancio solare)
          hover: "#FFB700", // Exact .btn-primary:hover
          soft: "#FFF6E5",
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
        serif: ['"Outfit"', "system-ui", "sans-serif"],
        heading: ['"Outfit"', "system-ui", "sans-serif"],
        cursive: ['"Caveat"', "cursive"],
        sans: [
          '"Inter"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
      },
      boxShadow: {
        coastal: "0 10px 24px -6px rgba(0, 119, 182, 0.10)",
        "coastal-lg": "0 20px 40px -10px rgba(0, 119, 182, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
