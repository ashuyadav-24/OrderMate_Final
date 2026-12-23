import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API } from "../../../api/api";
import { useTheme } from "../../../context/ThemeContext.jsx";
import ThemeToggle from "../../ThemeToggle.jsx";
import BottomNav from "../../BottomNav.jsx";
import ProfileModal from "../../ProfileModal.jsx";
import { socket } from "../../../socket";

const HOSTEL_OPTIONS = [
  { value: "A", label: "Hostel A (Girls)" },
  { value: "B", label: "Hostel B (Girls)" },
  { value: "C", label: "Hostel C (Girls)" },
  { value: "D", label: "Hostel D (Girls)" },
  { value: "E", label: "Hostel E (Boys)" },
  { value: "F", label: "Hostel F (Boys)" },
  { value: "G", label: "Hostel G (Boys)" },
  { value: "H", label: "Hostel H (Boys)" },
  { value: "I", label: "Hostel I (Boys)" },
  { value: "J", label: "Hostel J (Boys)" },
  { value: "K", label: "Hostel K (Boys)" },
  { value: "L", label: "Hostel L (Boys)" },
  { value: "M", label: "Hostel M (Girls)" },
];

function CreateOrder() {
  const navigate = useNavigate();
  const location = useLocation();
  const { palette } = useTheme();

  const getStoredUser = () => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw || raw === "undefined" || raw === "null") return {};
      const parsed = JSON.parse(raw);
      return parsed._id ? parsed : parsed.user || {};
    } catch {
      return {};
    }
  };

  const [user, setUser] = useState(getStoredUser);
  const [showProfile, setShowProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const validHostel = HOSTEL_OPTIONS.some((h) => h.value === user.hostelName)
    ? user.hostelName
    : "";

  const [form, setForm] = useState({
    platform: location.state?.platform || "instamart",
    targetAmount: "",
    duration: "",
    college: "NIT Jamshedpur",
    hostel: validHostel,
  });

  const platforms = [
    { id: "instamart", name: "Instamart", emoji: "🛒" },
    { id: "blinkit", name: "Blinkit", emoji: "💛" },
    { id: "zepto", name: "Zepto", emoji: "⚡" },
    { id: "amazon", name: "Amazon", emoji: "📦" },
    { id: "flipkart", name: "Flipkart", emoji: "🛍️" },
    { id: "bigbasket", name: "BigBasket", emoji: "🧺" },
    { id: "jiomart", name: "JioMart", emoji: "🔵" },
  ];

  const handlePositiveNumberChange = (field, raw) => {
    if (raw === "") {
      setForm((prev) => ({ ...prev, [field]: "" }));
      return;
    }
    const num = Number(raw);
    if (!Number.isNaN(num) && num >= 0) {
      setForm((prev) => ({ ...prev, [field]: raw }));
    }
  };

  const blockInvalidNumKeys = (e) => {
    if (["-", "+", "e", "E"].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const target = Number(form.targetAmount);
    const dur = Number(form.duration);

    if (!form.hostel) {
      setError("Please select your hostel");
      return;
    }
    if (!Number.isFinite(target) || target <= 0) {
      setError("Target amount must be greater than 0");
      return;
    }
    if (!Number.isFinite(dur) || dur <= 0) {
      setError("Duration must be greater than 0 minutes");
      return;
    }

    setSubmitting(true);
    try {
      await API.post("/orders/create", {
        ...form,
        college: "NIT Jamshedpur",
        targetAmount: target,
        duration: dur,
      });
      navigate("/active-orders");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create order");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    socket.disconnect();
    navigate("/");
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: 12,
    border: `1px solid ${palette.border}`,
    background: palette.bg,
    color: palette.text,
    fontSize: 14,
    outline: "none",
  };

  return (
    <div
      style={{
        minHeight: "100dvh",
        background: palette.bg,
        color: palette.text,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        paddingBottom: 92,
      }}
    >
      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        user={user}
        onUserUpdated={(updated) => setUser(updated)}
        onLogout={handleLogout}
      />

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "18px 18px 24px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 800, letterSpacing: "-0.4px", color: palette.text }}>
              New Group Order
            </div>
            <div style={{ fontSize: 12, color: palette.textMuted, marginTop: 2 }}>
              Pool carts with your hostelmates
            </div>
          </div>
          <ThemeToggle />
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            background: palette.surface,
            border: `1px solid ${palette.border}`,
            borderRadius: 20,
            padding: 18,
            boxShadow: palette.shadow,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {/* Platform Picker */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 8 }}>
              Platform
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {platforms.map((p) => {
                const active = form.platform === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, platform: p.id }))}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 12,
                      border: `1px solid ${active ? palette.accent : palette.border}`,
                      background: active ? palette.accentSoft : palette.bg,
                      color: active ? palette.accentText : palette.text,
                      fontSize: 13,
                      fontWeight: active ? 600 : 500,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span>{p.emoji}</span>
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Amount & Duration */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
                Target (₹)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 500"
                value={form.targetAmount}
                onKeyDown={blockInvalidNumKeys}
                onChange={(e) => handlePositiveNumberChange("targetAmount", e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
                Duration (mins)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 20"
                value={form.duration}
                onKeyDown={blockInvalidNumKeys}
                onChange={(e) => handlePositiveNumberChange("duration", e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Hostel Dropdown (A-M) */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
              Hostel
            </label>
            <select
              value={form.hostel}
              onChange={(e) => setForm((prev) => ({ ...prev, hostel: e.target.value }))}
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              <option value="">Select your hostel</option>
              {HOSTEL_OPTIONS.map((h) => (
                <option key={h.value} value={h.value}>
                  {h.label}
                </option>
              ))}
            </select>
          </div>

          {/* College (Fixed / Uneditable) */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
              College
            </label>
            <input
              value="NIT Jamshedpur"
              readOnly
              disabled
              style={{
                ...inputStyle,
                background: palette.surfaceMuted,
                color: palette.textMuted,
                cursor: "not-allowed",
              }}
            />
          </div>

          {error && (
            <div style={{ fontSize: 12, color: palette.danger, fontWeight: 600 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="om-tap"
            style={{
              width: "100%",
              padding: "13px",
              borderRadius: 14,
              border: "none",
              background: palette.accent,
              color: "#FFFFFF",
              fontSize: 14,
              fontWeight: 700,
              cursor: submitting ? "not-allowed" : "pointer",
              opacity: submitting ? 0.7 : 1,
              marginTop: 4,
            }}
          >
            {submitting ? "Creating..." : "Create Group Order"}
          </button>
        </form>
      </div>

      <BottomNav onOpenProfile={() => setShowProfile(true)} />
    </div>
  );
}

export default CreateOrder;
