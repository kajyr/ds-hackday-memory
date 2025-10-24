/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./public/**/*.{html,js,css}"],
  theme: {
    extend: {
      colors: {
        cream: "#FEFAE0",
      },
      animation: {
        flip: "flip 0.6s ease-out",
        "match-pulse": "matchPulse 0.6s ease-out",
        "turn-pulse": "turnPulse 1.5s ease-in-out infinite",
        "slide-in": "slideIn 0.3s ease-out",
      },
      keyframes: {
        flip: {
          "0%": { transform: "rotateY(0deg)" },
          "50%": { transform: "rotateY(90deg)" },
          "100%": { transform: "rotateY(0deg)" },
        },
        matchPulse: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.1)" },
        },
        turnPulse: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(76, 175, 80, 0.7)" },
          "50%": { boxShadow: "0 0 0 10px rgba(76, 175, 80, 0)" },
        },
        slideIn: {
          from: { transform: "translateX(400px)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
