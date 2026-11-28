/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        espresso: "#29221F",
        champagne: "#B89A68",
        ivory: "#F8F6F2",
        line: "#EAE5DE",
        muted: "#898078",
      },
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        luxe: "1rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(41,34,31,0.04), 0 8px 24px -8px rgba(41,34,31,0.12)",
      },
    },
  },
  plugins: [],
};
