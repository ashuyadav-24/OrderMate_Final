import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

function ThemeToggle() {
  const { isDark, toggleTheme, palette } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      style={{
        width: 38,
        height: 38,
        borderRadius: 12,
        border: `1px solid ${palette.border}`,
        background: palette.surface,
        color: palette.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all 0.2s ease",
      }}
    >
      {isDark ? <Sun size={17} color="#FBBF24" /> : <Moon size={17} color="#52525B" />}
    </button>
  );
}

export default ThemeToggle;
