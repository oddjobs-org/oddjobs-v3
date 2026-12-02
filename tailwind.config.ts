/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        amber: {
          glow: "#ffaa00",
          sunset: "#ff5e00",
          bright: "#ffb800",
        },
        surface: {
          DEFAULT: "#121216",
          elevated: "#1a1a22",
          border: "#282834",
        },
        brand: {
          navy: "#071B33",
          navy2: "#0B2444",
          orange: "#FF8A1E",
          orangeSoft: "#FFB25E",
          mist: "#F2F6FA",
          cream: "#FFF7ED",
          muted: "#4C5D73",
          line: "rgba(7,27,51,0.14)",
          lineLight: "rgba(255,255,255,0.18)",
        },
      },
      fontFamily: {
        display: [
          "var(--font-montserrat)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        body: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(7,27,51,0.06), 0 10px 30px rgba(7,27,51,0.08)",
        float: "0 8px 20px rgba(7,27,51,0.28)",
      },
      backgroundImage: {
        'glow-gradient': 'radial-gradient(circle at 50% 120%, rgba(255, 94, 0, 0.4) 0%, rgba(255, 170, 0, 0.2) 30%, transparent 70%)',
      }
    },
  },
  plugins: [],
};
