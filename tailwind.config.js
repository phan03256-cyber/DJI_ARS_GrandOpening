/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidianBlack: "#0B0B0F",
        matteTitanium: "#14141C",
        cyberCyan: "#00E5FF",
        anodizedGold: "#E5A93C",
      },
      fontFamily: {
        plusJakarta: ["'Plus Jakarta Sans'", "sans-serif"],
        inter: ["'Inter'", "sans-serif"],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(0, 229, 255, 0.2)',
        'glow-cyan-hover': '0 0 30px rgba(0, 229, 255, 0.35)',
        'glow-gold': '0 0 20px rgba(229, 169, 60, 0.2)',
        'glow-gold-hover': '0 0 30px rgba(229, 169, 60, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
