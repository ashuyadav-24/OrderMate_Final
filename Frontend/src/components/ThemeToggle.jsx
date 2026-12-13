import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

function ThemeToggle() {
  const { isDark, toggleTheme, palette } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggleTheme}
      title={isDark ? "Night mode ON — tap for Day mode" : "Day mode — tap for Night mode"}
      style={{
        width: 56,
        height: 30,
        padding: 3,
        borderRadius: 999,
        border: `1px solid ${palette.border}`,
        background: isDark ? palette.accentSoft : palette.surfaceMuted,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "relative",
        cursor: "pointer",
        transition: "background 0.25s ease, border-color 0.25s ease",
      }}
    >
      <Sun
        size={13}
        color={isDark ? palette.textMuted : palette.amber}
        style={{ marginLeft: 4, zIndex: 1, opacity: isDark ? 0.55 : 1 }}
      />
      <Moon
        size={13}
        color={isDark ? palette.accentText : palette.textMuted}
        style={{ marginRight: 4, zIndex: 1, opacity: isDark ? 1 : 0.55 }}
      />
      <span
        style={{
          position: "absolute",
          top: 2,
          left: isDark ? 28 : 2,
          width: 24,
          height: 24,
          borderRadius: "50%",
          background: isDark ? palette.accent : "#FFFFFF",
          boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
          transition: "left 0.22s cubic-bezier(0.4, 0, 0.2, 1), background 0.22s ease",
        }}
      />
    </button>
  );
}

export default ThemeToggle;
