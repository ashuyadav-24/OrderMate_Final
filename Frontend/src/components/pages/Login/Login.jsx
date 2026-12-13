import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { API } from "../../../api/api.js";
import { useTheme } from "../../../context/ThemeContext.jsx";
import ThemeToggle from "../../ThemeToggle.jsx";
import { ArrowRight, ShieldCheck, Sparkles, MoonStar } from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const { palette } = useTheme();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/home");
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
      }}
    >
      <div style={{ maxWidth: 460, width: "100%", margin: "0 auto", padding: "20px 20px 28px", boxSizing: "border-box", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        {/* Top Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                background: palette.accentSoft,
                color: palette.accentText,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 17,
              }}
            >
              🍜
            </span>
            <div>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 18, letterSpacing: "-0.3px", color: palette.text }}>
                OrderMate
              </div>
              <div style={{ fontSize: 11, color: palette.textMuted }}>Hostel group carts</div>
            </div>
          </div>

          <ThemeToggle />
        </div>

        {/* Main Content */}
        <div style={{ my: "auto", padding: "28px 0" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 11px",
              borderRadius: 999,
              background: palette.amberSoft,
              color: palette.amber,
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            <MoonStar size={13} /> Late-night cravings? Pool &amp; save
          </div>

          <h1
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: 32,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.7px",
              color: palette.text,
              margin: "0 0 10px",
            }}
          >
            Midnight Maggi or morning chai —{" "}
            <span style={{ color: palette.accentText }}>split the delivery.</span>
          </h1>

          <p style={{ fontSize: 14, color: palette.textMuted, lineHeight: 1.6, margin: "0 0 24px" }}>
            Team up with hostelmates on Instamart, Zepto, Blinkit &amp; more. Hit the minimum cart together, pay ₹0 delivery.
          </p>

          {/* Sign-In Card */}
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
              Sign in to your hostel
            </div>
            <div style={{ fontSize: 13, color: palette.textMuted, marginBottom: 16 }}>
              We'll send a 4-digit OTP to verify you.
            </div>

            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@nitjsr.ac.in"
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

            <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 16, flexWrap: "wrap", fontSize: 12, color: palette.textMuted }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <ShieldCheck size={14} color={palette.accentText} /> OTP verified
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <Sparkles size={14} color={palette.amber} /> Hostel-only rooms
              </span>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div style={{ textAlign: "center", fontSize: 12, color: palette.textMuted }}>
          Built for campus life · <strong style={{ color: palette.text }}>Ashutosh Singh</strong> (NIT Jamshedpur)
        </div>
      </div>
    </div>
  );
}

export default Login;
