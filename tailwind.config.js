/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./{app,components,lib}/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#EEF6FC", 100: "#D7E9F7", 200: "#AFD3EF", 500: "#207BBE", 600: "#1A66A0", 700: "#165283", 900: "#10344F" },
      },
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"] },
    },
  },
  plugins: [],
};
