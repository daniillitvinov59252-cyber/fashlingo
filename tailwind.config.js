/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: "var(--sand)",
        sandDark: "var(--sand-dark)",
        teal: "var(--teal)",
        tealDark: "var(--teal-dark)",
        ink: "var(--ink)",
        secondary: "var(--secondary)",
        surface: "var(--surface)",
      },
      fontFamily: {
        serif: ["'DM Serif Display'", "serif"],
        sans: ["'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
