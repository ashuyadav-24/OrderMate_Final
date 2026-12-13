import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

const LIGHT_PALETTE = {
  bg: "#FAF7F2",             // Warm creamy alabaster
  heroGradient: "linear-gradient(160deg, #EA580C 0%, #F97316 58%, #FB923C 100%)",
  surface: "#FFFFFF",        // Crisp white card
  surfaceGlass: "rgba(255, 255, 255, 0.86)",
  surfaceMuted: "#F2ECE4",   // Warm sand pill
  border: "#EAE2D7",         // Soft sand border
  text: "#171513",           // Crisp espresso-obsidian
  textMuted: "#78716C",      // Warm stone
  accent: "#EA580C",         // Rich burnt-ember orange
  accentDark: "#171513",     // Obsidian contrast pill (Image 4)
  accentSoft: "rgba(234, 88, 12, 0.11)",
  accentText: "#C2410C",
  amber: "#D97706",
  amberSoft: "rgba(217, 119, 6, 0.12)",
  success: "#15803D",
  successSoft: "rgba(21, 128, 61, 0.11)",
  navBg: "rgba(255, 253, 250, 0.9)",
  danger: "#DC2626",
  dangerSoft: "rgba(220, 38, 38, 0.09)",
  shadow: "0 8px 28px rgba(23, 21, 19, 0.06)",
};

const DARK_PALETTE = {
  bg: "#0D0B10",             // Deep obsidian
  heroGradient: "radial-gradient(ellipse 110% 85% at 50% -15%, rgba(234, 88, 12, 0.45) 0%, rgba(194, 65, 12, 0.16) 48%, rgba(13, 11, 16, 0) 85%)",
  surface: "#17141C",        // Warm obsidian card
  surfaceGlass: "rgba(26, 22, 32, 0.78)",
  surfaceMuted: "#231E2A",   // Elevated plum-charcoal
  border: "rgba(255, 255, 255, 0.09)",
  text: "#FAF7F5",           // Warm off-white
  textMuted: "#A8A29E",      // Warm muted gray
  accent: "#F97316",         // Warm glowing ember
  accentDark: "#F97316",
  accentSoft: "rgba(249, 115, 22, 0.16)",
  accentText: "#FB923C",
  amber: "#FBBF24",
  amberSoft: "rgba(251, 191, 36, 0.14)",
  success: "#34D399",
  successSoft: "rgba(52, 211, 153, 0.14)",
  navBg: "rgba(22, 19, 27, 0.88)",
  danger: "#F87171",
  dangerSoft: "rgba(248, 113, 113, 0.14)",
  shadow: "0 10px 32px rgba(0, 0, 0, 0.42)",
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("ordermate_theme") || "dark"
  );

  useEffect(() => {
    localStorage.setItem("ordermate_theme", theme);
    document.body.style.backgroundColor =
      theme === "dark" ? DARK_PALETTE.bg : LIGHT_PALETTE.bg;
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const isDark = theme === "dark";
  const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, palette }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: "dark",
      isDark: true,
      toggleTheme: () => {},
      palette: DARK_PALETTE,
    };
  }
  return ctx;
}
