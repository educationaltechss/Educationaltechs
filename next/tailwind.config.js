/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class", // ✅ required for manual toggling
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
