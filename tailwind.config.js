/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(214 32% 91%)",
        background: "hsl(210 20% 98%)",
        card: "hsl(0 0% 100%)",
      },
      boxShadow: { card: "0 1px 0 rgba(16,24,40,0.04)" },
      borderRadius: { xl: "12px", "2xl": "16px" },
    },
  },
  plugins: [],
};
