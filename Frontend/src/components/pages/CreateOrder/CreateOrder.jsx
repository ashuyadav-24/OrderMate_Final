import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API } from "../../../api/api";
import { useTheme } from "../../../context/ThemeContext.jsx";
import ThemeToggle from "../../ThemeToggle.jsx";
import BottomNav from "../../BottomNav.jsx";
import ProfileModal from "../../ProfileModal.jsx";
import { socket } from "../../../socket";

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
  const [form, setForm] = useState({
    platform: location.state?.platform || "instamart",
    targetAmount: "",
    duration: "",
    college: user.collegeName || "NIT Jamshedpur",
    hostel: user.hostelName || "",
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.targetAmount || !form.duration || !form.hostel.trim()) {
      alert("Please fill target amount, duration, and hostel");
      return;
    }
    setSubmitting(true);
    try {
      await API.post("/orders/create", {
        ...form,
        targetAmount: Number(form.targetAmount),
        duration: Number(form.duration),
      });
      navigate("/active-orders");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create order");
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
                placeholder="e.g. 500"
                value={form.targetAmount}
                onChange={(e) => setForm((prev) => ({ ...prev, targetAmount: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
                Duration (mins)
              </label>
              <input
                type="number"
                placeholder="e.g. 20"
                value={form.duration}
                onChange={(e) => setForm((prev) => ({ ...prev, duration: e.target.value }))}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Hostel */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
              Hostel
            </label>
            <input
              placeholder="e.g. Hostel K"
              value={form.hostel}
              onChange={(e) => setForm((prev) => ({ ...prev, hostel: e.target.value }))}
              style={inputStyle}
            />
          </div>

          {/* College */}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
              College
            </label>
            <input
              placeholder="e.g. NIT Jamshedpur"
              value={form.college}
              onChange={(e) => setForm((prev) => ({ ...prev, college: e.target.value }))}
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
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
