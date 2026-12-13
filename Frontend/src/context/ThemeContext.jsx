import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

const LIGHT_PALETTE = {
  bg: "#FAF6F0",          // Warm chai-parchment
  surface: "#FFFDF9",     // Soft ivory card
  surfaceMuted: "#F1EAE0",// Warm sand pill
  border: "#E6DDD0",      // Gentle warm border
  text: "#1E1916",        // Deep espresso
  textMuted: "#786B5E",   // Warm cocoa
  accent: "#D95D39",      // Cozy terracotta / chai sunset
  accentSoft: "rgba(217, 93, 57, 0.11)",
  accentText: "#C24A28",
  amber: "#D97706",
  amberSoft: "rgba(217, 119, 6, 0.12)",
  navBg: "rgba(255, 253, 249, 0.94)",
  danger: "#DC2626",
  dangerSoft: "rgba(220, 38, 38, 0.09)",
  shadow: "0 4px 18px rgba(30, 25, 22, 0.05)",
};

const DARK_PALETTE = {
  bg: "#131116",          // Cozy midnight hostel plum-charcoal
  surface: "#1C1821",     // Warm elevated card
  surfaceMuted: "#27212E",// Soft plum-mocha
  border: "#322B3B",      // Subtle warm border
  text: "#F7F3EE",        // Warm cream
  textMuted: "#A89BB3",   // Soft lavender-taupe
  accent: "#F07148",      // Warm fairy-light coral
  accentSoft: "rgba(240, 113, 72, 0.16)",
  accentText: "#FF9776",
  amber: "#FBBF24",
  amberSoft: "rgba(251, 191, 36, 0.14)",
  navBg: "rgba(28, 24, 33, 0.94)",
  danger: "#F87171",
  dangerSoft: "rgba(248, 113, 113, 0.13)",
  shadow: "0 6px 22px rgba(0, 0, 0, 0.32)",
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("ordermate_theme") || "light"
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
      theme: "light",
      isDark: false,
      toggleTheme: () => {},
      palette: LIGHT_PALETTE,
    };
  }
  return ctx;
}
