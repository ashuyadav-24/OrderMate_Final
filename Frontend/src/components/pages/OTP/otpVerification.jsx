import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../../../api/api";
import { useTheme } from "../../../context/ThemeContext.jsx";
import ThemeToggle from "../../ThemeToggle.jsx";
import { ArrowLeft, ArrowRight, RotateCw } from "lucide-react";

function OtpVerification() {
  const inputs = useRef([]);
  const navigate = useNavigate();
  const { palette } = useTheme();
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const email = localStorage.getItem("email") || "your email";

  const showToast = (msg, type = "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleChange = (e, index) => {
    const value = e.target.value;
    if (!/^[0-9]?$/.test(value)) return;
    if (value && index < 3) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !e.target.value && index > 0) {
      inputs.current[index - 1]?.focus();
    }
    if (e.key === "Enter") {
      handleVerifyOTP();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!pasted) return;
    e.preventDefault();
    pasted.split("").forEach((digit, idx) => {
      if (inputs.current[idx]) inputs.current[idx].value = digit;
    });
    inputs.current[Math.min(pasted.length, 3)]?.focus();
  };

  const handleVerifyOTP = async () => {
    try {
      setLoading(true);
      const otp = inputs.current.map((input) => input?.value || "").join("");
      if (otp.length !== 4) {
        showToast("Please enter the full 4-digit OTP");
        return;
      }
      const res = await API.post("/auth/verify-otp", { email: localStorage.getItem("email"), otp });
      const { token, isNewUser, user } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      if (isNewUser) {
        navigate("/createAccount");
      } else {
        navigate("/home");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      setResending(true);
      await API.post("/auth/send-otp", { email: localStorage.getItem("email") });
      showToast("Fresh OTP sent to your inbox!", "success");
      inputs.current.forEach((input) => {
        if (input) input.value = "";
      });
      inputs.current[0]?.focus();
    } catch {
      showToast("Failed to resend OTP. Try again.");
    } finally {
      setResending(false);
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
      }}
    >
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 9999,
            padding: "10px 18px",
            borderRadius: 12,
            background: toast.type === "success" ? palette.accent : palette.danger,
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 600,
            boxShadow: palette.shadow,
            maxWidth: "88vw",
            textAlign: "center",
          }}
        >
          {toast.msg}
        </div>
      )}

      <div style={{ maxWidth: 460, width: "100%", margin: "0 auto", padding: "20px 20px 28px", boxSizing: "border-box", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button
            type="button"
            onClick={() => navigate("/")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 12px",
              borderRadius: 12,
              border: `1px solid ${palette.border}`,
              background: palette.surface,
              color: palette.text,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={15} /> Back
          </button>

          <ThemeToggle />
        </div>

        {/* OTP Card */}
        <div
          style={{
            background: palette.surface,
            border: `1px solid ${palette.border}`,
            borderRadius: 24,
            padding: "26px 22px",
            boxShadow: palette.shadow,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: palette.accentSoft,
              color: palette.accentText,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              marginBottom: 14,
            }}
          >
            ✉️
          </div>

          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 800, margin: "0 0 6px", color: palette.text }}>
            Check your inbox
          </h1>
          <p style={{ fontSize: 13, color: palette.textMuted, lineHeight: 1.55, margin: "0 0 24px" }}>
            Enter the 4-digit code sent to{" "}
            <strong style={{ color: palette.accentText }}>{email}</strong>
          </p>

          {/* 4 OTP Inputs */}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 24 }}>
            {[0, 1, 2, 3].map((idx) => (
              <input
                key={idx}
                ref={(el) => (inputs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                autoFocus={idx === 0}
                onChange={(e) => handleChange(e, idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                onPaste={handlePaste}
                style={{
                  width: 58,
                  height: 62,
                  textAlign: "center",
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: 24,
                  fontWeight: 700,
                  borderRadius: 16,
                  border: `1.5px solid ${palette.border}`,
                  background: palette.bg,
                  color: palette.text,
                  outline: "none",
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleVerifyOTP}
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px 16px",
              borderRadius: 14,
              border: "none",
              background: palette.accent,
              color: "#FFFFFF",
              fontSize: 15,
              fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <span>{loading ? "Verifying..." : "Verify & Continue"}</span>
            {!loading && <ArrowRight size={17} />}
          </button>

          <div style={{ textAlign: "center", marginTop: 18 }}>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              style={{
                background: "none",
                border: "none",
                color: palette.accentText,
                fontSize: 13,
                fontWeight: 600,
                cursor: resending ? "not-allowed" : "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <RotateCw size={13} />
              {resending ? "Resending..." : "Didn't get it? Resend OTP"}
            </button>
          </div>
        </div>

        <div style={{ textAlign: "center", fontSize: 12, color: palette.textMuted }}>
          OrderMate · Campus Group Ordering
        </div>
      </div>
    </div>
  );
}

export default OtpVerification;
