import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

const LIGHT_PALETTE = {
  bg: "#F6F6F4",
  surface: "#FFFFFF",
  surfaceMuted: "#EFEFEA",
  border: "#E5E4DF",
  text: "#18181B",
  textMuted: "#71717A",
  accent: "#0F766E",
  accentSoft: "rgba(15, 118, 110, 0.10)",
  accentText: "#0F766E",
  navBg: "rgba(255, 255, 255, 0.94)",
  danger: "#DC2626",
  dangerSoft: "rgba(220, 38, 38, 0.09)",
  shadow: "0 2px 12px rgba(24, 24, 27, 0.05)",
};

const DARK_PALETTE = {
  bg: "#111315",
  surface: "#191C20",
  surfaceMuted: "#22262C",
  border: "#2A2F36",
  text: "#F4F4F5",
  textMuted: "#9CA3AF",
  accent: "#14B8A6",
  accentSoft: "rgba(20, 184, 166, 0.14)",
  accentText: "#5EEAD4",
  navBg: "rgba(25, 28, 32, 0.94)",
  danger: "#F87171",
  dangerSoft: "rgba(248, 113, 113, 0.12)",
  shadow: "0 4px 16px rgba(0, 0, 0, 0.28)",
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
