/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cognify: {
          dark: "#0a0a0f",
          surface: "#12121a",
          card: "rgba(255,255,255,0.05)",
          border: "rgba(255,255,255,0.08)",
          accent: "#6366f1",
          accent2: "#8b5cf6",
          success: "#22c55e",
          warn: "#eab308",
          danger: "#ef4444",
        },
      },
      fontFamily: {
        sans: ["Outfit", "system-ui", "sans-serif"],
        display: ["Clash Display", "Outfit", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-mesh": "radial-gradient(at 40% 20%, hsla(250,80%,40%,0.3) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(260,70%,30%,0.2) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(240,60%,25%,0.2) 0px, transparent 50%)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "countdown": "countdown 1s linear forwards",
      },
      keyframes: {
        countdown: {
          "0%": { strokeDashoffset: "0" },
          "100%": { strokeDashoffset: "283" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
