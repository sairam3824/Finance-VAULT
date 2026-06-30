export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        vault: {
          bg: "#080B11",
          surface: "#0D1117",
          border: "#1C2333",
          accent: "#00FF88",
          "accent-dim": "#00CC6A",
          text: "#E6EDF3",
          muted: "#7D8590",
          red: "#FF4757",
          blue: "#58A6FF",
          gold: "#FFB347"
        }
      },
      fontFamily: {
        display: ["Syne", "sans-serif"],
        sans: ["DM Sans", "sans-serif"],
        mono: ["DM Mono", "monospace"]
      },
      keyframes: {
        "slide-up": {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" }
        },
        "fade-in": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 }
        }
      },
      animation: {
        "slide-up": "slide-up 0.4s ease-out",
        "fade-in": "fade-in 0.3s ease-out"
      }
    }
  },
  plugins: []
};
