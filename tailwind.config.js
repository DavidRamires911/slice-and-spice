/** @type {import('tailwindcss').Config} */
//eslint-disable-next-line
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
        serif: ['"Fraunces"', "Georgia", "serif"],
        hand: ['"Caveat"', "cursive"],
      },
      colors: {
        cream: {
          50: "#FDF9F2",
          100: "#F8F0E3",
          200: "#EFE1C9",
          300: "#E3CCA5",
          400: "#D2B07D",
        },
        char: {
          600: "#4A4036",
          700: "#3A322A",
          800: "#2A241E",
          900: "#1C1814",
        },
        terra: {
          50: "#FBEDE7",
          100: "#F6D9CD",
          300: "#E79A7E",
          400: "#D9714F",
          500: "#C4552F",
          600: "#A94424",
          700: "#8A361C",
        },
        olive: {
          50: "#F1F3E6",
          100: "#E2E7CB",
          400: "#8E9A55",
          500: "#6E7B3B",
          600: "#56612D",
          700: "#424A23",
        },
        crust: {
          300: "#EBC58A",
          400: "#DDA65A",
          500: "#C98B3A",
        },
      },
      height: {
        screen: "100dvh",
      },
      boxShadow: {
        rustic: "0 1px 0 rgba(255,255,255,.6) inset, 0 10px 30px -12px rgba(58,40,20,.35)",
        stamp: "0 0 0 2px #F8F0E3, 0 0 0 4px currentColor",
      },
      keyframes: {
        drop: {
          "0%": { opacity: 0, transform: "scale(1.35) translateY(-12px)" },
          "100%": { opacity: 1, transform: "scale(1) translateY(0)" },
        },
        "fade-up": {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        pulse_ring: {
          "0%": { transform: "scale(.6)", opacity: 0.8 },
          "100%": { transform: "scale(2.2)", opacity: 0 },
        },
        swing: {
          "0%, 100%": { transform: "translateX(-50%) rotate(-2.5deg)" },
          "50%": { transform: "translateX(-50%) rotate(2.5deg)" },
        },
        bob: {
          "0%, 100%": { transform: "translateY(0) scaleX(-1)" },
          "50%": { transform: "translateY(-3px) scaleX(-1)" },
        },
      },
      animation: {
        drop: "drop .45s cubic-bezier(.2,.9,.3,1.2) both",
        "fade-up": "fade-up .5s ease-out both",
        "spin-slow": "spin-slow 2.4s linear infinite",
        pulse_ring: "pulse_ring 1.8s ease-out infinite",
        swing: "swing 3.2s ease-in-out infinite",
        bob: "bob .5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
