import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: "#0A2151", // dark blue (tsi)
        secondary: "#3D3D3D", // dark grey
        tertiary: "#1a2b4b",
        accent: "#83D5F7", // light blue (tsi)
        football: "#4A2900", // brown
        basketball: "#FF692E", // orange
        tennis: "#4100CA", // purple
        volleyball: "#000000",
        hockey: "#4169E1", // royal blue
        golf: "#0297AB", // light blue
        baseball: "#4FAB58", // green
        soccer: "#FF1493", // dark-pink
        nascar: "#FE5B5E", // red
        rugby: "#000000",
        mma: "#000000",
        boxing: "#000000",
        cricket: "#000000",
        lacrosse: "#000000",
        waterpolo: "#000000",
        softball: "#000000",
        beachvolleyball: "#000000",
        f1: "#000000",
        concert: "#7F47F580", //purple with 80% opacity
        default: "#000000",
      },
      fontFamily: {
        futura: ["var(--font-futura)"],
        inter: ["var(--font-inter)"],
        roboto: ["var(--font-roboto)"],
      },
    },
  },
  plugins: [],
} satisfies Config;
