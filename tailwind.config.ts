import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0a0f",
          soft: "#101019",
          card: "#14141f",
        },
        brand: {
          50: "#f3eaff",
          100: "#e3d0ff",
          200: "#c8a3ff",
          300: "#aa78ff",
          400: "#8b4dff",
          500: "#6e2cf2",
          600: "#5818c9",
          700: "#43129b",
          800: "#2e0c6e",
          900: "#1c0644",
        },
        accent: {
          DEFAULT: "#ff5fa8",
          soft: "#ffb1d3",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 60px -10px rgba(138,80,255,0.45)",
        ring: "0 0 0 1px rgba(255,255,255,0.06), 0 30px 60px -20px rgba(0,0,0,0.6)",
      },
      keyframes: {
        sonar: {
          "0%": { transform: "scale(1)", opacity: "0.85" },
          "55%": { opacity: "0.28" },
          "100%": { transform: "scale(3.2)", opacity: "0" },
        },
        floaty: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        sonar: "sonar var(--sonar-duration,3s) cubic-bezier(0.215,0.61,0.355,1) infinite",
        floaty: "floaty 4s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
