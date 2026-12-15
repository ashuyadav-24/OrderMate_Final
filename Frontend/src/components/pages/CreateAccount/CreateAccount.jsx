import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../../../api/api.js";
import { useTheme } from "../../../context/ThemeContext.jsx";
import ThemeToggle from "../../ThemeToggle.jsx";
import { ArrowRight } from "lucide-react";
import BrandLogo from "../../BrandLogo.jsx";

function CreateAccount() {
  const navigate = useNavigate();
  const { palette } = useTheme();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    collegeName: "NIT Jamshedpur",
    hostelName: "",
    userName: "",
  });

  const handleCreateAccount = async (e) => {
    e?.preventDefault();
    const { name, collegeName, hostelName, userName } = form;
    if (!name.trim() || !collegeName.trim() || !hostelName.trim() || !userName.trim()) {
      alert("All fields are required");
      return;
    }
    setSaving(true);
    try {
      const res = await API.put("/auth/profile", {
        name: name.trim(),
        collegeName: collegeName.trim(),
        hostelName: hostelName.trim(),
        userName: userName.trim(),
      });
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/home");
    } catch (err) {
      alert(err.response?.data?.message || "Error creating profile");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: 14,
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
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ maxWidth: 460, width: "100%", margin: "0 auto", padding: "20px 20px 28px", boxSizing: "border-box", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <BrandLogo size={34} />
            <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 19, color: palette.text }}>
              OrderMate
            </span>
          </div>
          <ThemeToggle />
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleCreateAccount}
          className="om-fade-up"
          style={{
            background: palette.surface,
            border: `1px solid ${palette.border}`,
            borderRadius: 24,
            padding: "24px 20px",
            boxShadow: palette.shadow,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div>
            <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 800, margin: "0 0 4px", color: palette.text }}>
              Set up your hostel profile
            </h1>
            <p style={{ fontSize: 13, color: palette.textMuted, margin: 0 }}>
              Tell us your hostel so you see carts near you.
            </p>
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
              Full Name
            </label>
            <input
              type="text"
              placeholder="Your full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
              College
            </label>
            <select
              value={form.collegeName}
              onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
              style={inputStyle}
            >
              <option value="NIT Jamshedpur">NIT Jamshedpur</option>
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
              Hostel
            </label>
            <select
              value={form.hostelName}
              onChange={(e) => setForm({ ...form, hostelName: e.target.value })}
              style={inputStyle}
            >
              <option value="">Select your hostel</option>
              <option value="A">Hostel A (Girls)</option>
              <option value="B">Hostel B (Girls)</option>
              <option value="C">Hostel C (Girls)</option>
              <option value="D">Hostel D (Girls)</option>
              <option value="E">Hostel E (Boys)</option>
              <option value="F">Hostel F (Boys)</option>
              <option value="G">Hostel G (Boys)</option>
              <option value="H">Hostel H (Boys)</option>
              <option value="I">Hostel I (Boys)</option>
              <option value="J">Hostel J (Boys)</option>
              <option value="K">Hostel K (Boys)</option>
              <option value="L">Hostel L (Boys)</option>
              <option value="M">Hostel M (Girls)</option>
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: palette.textMuted, marginBottom: 6 }}>
              Username
            </label>
            <input
              type="text"
              placeholder="e.g. ashutosh_24"
              value={form.userName}
              onChange={(e) => setForm({ ...form, userName: e.target.value })}
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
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
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.7 : 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginTop: 4,
            }}
          >
            <span>{saving ? "Saving..." : "Enter OrderMate"}</span>
            {!saving && <ArrowRight size={17} />}
          </button>
        </form>

        <div style={{ textAlign: "center", fontSize: 12, color: palette.textMuted }}>
          OrderMate · Order together. Save together.
        </div>
      </div>
    </div>
  );
}

export default CreateAccount;
