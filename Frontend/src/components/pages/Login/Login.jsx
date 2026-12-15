import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { API } from "../../../api/api.js";
import { useTheme } from "../../../context/ThemeContext.jsx";
import ThemeToggle from "../../ThemeToggle.jsx";
import { ArrowRight } from "lucide-react";
import { clearAuthStorage, isTokenExpired } from "../../../utils/auth.js";

function Login() {
  const navigate = useNavigate();
  const { palette, isDark } = useTheme();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!isTokenExpired(token)) {
      navigate("/home", { replace: true });
    } else if (token) {
      clearAuthStorage();
    }
  }, [navigate]);

  const handleSendOTP = async (e) => {
    e?.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Enter your email address first");
      return;
    }
    setSending(true);
    try {
      await API.post("/auth/send-otp", { email: email.trim() });
      localStorage.setItem("email", email.trim());
      navigate("/otp");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100dvh",
        background: palette.bg,
        color: palette.text,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
      }}
    >
      {isDark && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: 260,
            background: palette.heroGradient,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ maxWidth: 460, width: "100%", margin: "0 auto", padding: "20px 20px 28px", boxSizing: "border-box", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", zIndex: 2 }}>
        {/* Top Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                background: palette.accentSoft,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 17,
              }}
            >
              🍜
            </span>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 19, color: palette.text }}>
              OrderMate
            </span>
          </div>

          <ThemeToggle />
        </div>

        {/* Simple, Clean Center Content */}
        <div className="om-fade-up" style={{ padding: "24px 0" }}>
          <h1
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: 32,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.7px",
              color: palette.text,
              margin: "0 0 8px",
            }}
          >
            Group orders,{" "}
            <span style={{ color: palette.accentText }}>zero wasted fees.</span>
          </h1>
          <p style={{ fontSize: 14, color: palette.textMuted, margin: "0 0 24px", lineHeight: 1.55 }}>
            Pool carts with your hostelmates and save on delivery.
          </p>

          <form
            onSubmit={handleSendOTP}
            style={{
              background: palette.surface,
              border: `1px solid ${palette.border}`,
              borderRadius: 22,
              padding: 20,
              boxShadow: palette.shadow,
            }}
          >
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 700, color: palette.text, marginBottom: 4 }}>
              Sign in
            </div>
            <div style={{ fontSize: 13, color: palette.textMuted, marginBottom: 16 }}>
              Enter your email to get a 4-digit OTP.
            </div>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "13px 14px",
                borderRadius: 14,
                border: `1px solid ${palette.border}`,
                background: palette.bg,
                color: palette.text,
                fontSize: 15,
                outline: "none",
                marginBottom: error ? 8 : 14,
              }}
            />

            {error && (
              <div style={{ fontSize: 12, color: palette.danger, marginBottom: 12, fontWeight: 500 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="om-tap"
              style={{
                width: "100%",
                padding: "13px 16px",
                borderRadius: 14,
                border: "none",
                background: palette.accent,
                color: "#FFFFFF",
                fontSize: 15,
                fontWeight: 700,
                cursor: sending ? "not-allowed" : "pointer",
                opacity: sending ? 0.7 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <span>{sending ? "Sending OTP..." : "Send OTP"}</span>
              {!sending && <ArrowRight size={17} />}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div style={{ textAlign: "center", fontSize: 12, color: palette.textMuted }}>
          <strong style={{ color: palette.accentText }}>OrderMate</strong> · Created by Ashutosh Singh (NIT Jamshedpur)
        </div>
      </div>
    </div>
  );
}

export default Login;
