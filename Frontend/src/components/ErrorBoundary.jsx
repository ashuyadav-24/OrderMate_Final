import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext.jsx";

function ErrorBoundary() {
  const navigate = useNavigate();
  const { palette } = useTheme();

  return (
    <div
      style={{
        minHeight: "100dvh",
        background: palette.bg,
        color: palette.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 380,
          width: "100%",
          background: palette.surface,
          border: `1px solid ${palette.border}`,
          borderRadius: 24,
          padding: 28,
          textAlign: "center",
          boxShadow: palette.shadow,
        }}
      >
        <div style={{ fontSize: 36, marginBottom: 10 }}>⚡</div>
        <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 800, marginBottom: 6 }}>
          OrderMate
        </div>
        <div style={{ fontSize: 13, color: palette.textMuted, marginBottom: 20 }}>
          Something went out of sync. Let's get you back to your orders.
        </div>
        <button
          type="button"
          onClick={() => navigate("/home", { replace: true })}
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: 14,
            border: "none",
            background: palette.accent,
            color: "#FFFFFF",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

export default ErrorBoundary;
