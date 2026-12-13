import { useState, useEffect } from "react";
import { X, Edit3, Check, LogOut, Sun, Moon } from "lucide-react";
import { API } from "../api/api.js";
import { useTheme } from "../context/ThemeContext.jsx";

function ProfileModal({ isOpen, onClose, user, onUserUpdated, onToast, onLogout }) {
  const { isDark, toggleTheme, palette } = useTheme();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    userName: "",
    hostelName: "",
    collegeName: "",
    phoneNo: "",
  });

  useEffect(() => {
    if (user && isOpen) {
      setForm({
        name: user.name || "",
        userName: user.userName || "",
        hostelName: user.hostelName || "",
        collegeName: user.collegeName || "",
        phoneNo: user.phoneNo ? String(user.phoneNo) : "",
      });
      setEditing(false);
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const initials = (user.name || user.userName || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      onToast?.("Name cannot be empty", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        userName: form.userName.trim() || undefined,
        hostelName: form.hostelName.trim(),
        collegeName: form.collegeName.trim(),
        phoneNo: form.phoneNo ? Number(form.phoneNo) : undefined,
      };
      const res = await API.put("/auth/profile", payload);
      const updatedUser = res.data?.user || { ...user, ...payload };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      onUserUpdated?.(updatedUser);
      setEditing(false);
      onToast?.("Profile updated", "success");
    } catch (err) {
      onToast?.(err.response?.data?.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.45)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        zIndex: 1000,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 480,
          maxHeight: "88vh",
          overflowY: "auto",
          background: palette.surface,
          borderTop: `1px solid ${palette.border}`,
          borderRadius: "24px 24px 0 0",
          padding: "16px 20px 28px",
          boxShadow: "0 -12px 40px rgba(0, 0, 0, 0.2)",
        }}
      >
        {/* Drag handle */}
        <div
          style={{
            width: 38,
            height: 4,
            borderRadius: 4,
            background: palette.border,
            margin: "0 auto 16px",
          }}
        />

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <span style={{ fontWeight: 700, fontSize: 16, color: palette.text }}>Profile</span>
          <div style={{ display: "flex", gap: 8 }}>
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "7px 12px",
                  borderRadius: 10,
                  border: `1px solid ${palette.border}`,
                  background: palette.surfaceMuted,
                  color: palette.text,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Edit3 size={13} /> Edit
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                border: `1px solid ${palette.border}`,
                background: palette.surfaceMuted,
                color: palette.textMuted,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Avatar */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: palette.accentSoft,
              color: palette.accentText,
              border: `1px solid ${palette.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 17, color: palette.text }}>
              {user.name || "OrderMate User"}
            </div>
            <div style={{ fontSize: 13, color: palette.textMuted, marginTop: 2 }}>
              @{user.userName || "username"} · {user.hostelName || "No hostel"}
            </div>
          </div>
        </div>

        {!editing ? (
          <>
            <div
              style={{
                borderRadius: 16,
                border: `1px solid ${palette.border}`,
                background: palette.bg,
                overflow: "hidden",
                marginBottom: 14,
              }}
            >
              {[
                { label: "Name", value: user.name || "Not set" },
                { label: "Hostel", value: user.hostelName || "Not set" },
                { label: "College", value: user.collegeName || "Not set" },
                { label: "Email", value: user.email || "Not set" },
                { label: "Phone", value: user.phoneNo || "Not set" },
              ].map((row, idx, arr) => (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 14px",
                    borderBottom: idx < arr.length - 1 ? `1px solid ${palette.border}` : "none",
                    fontSize: 13,
                  }}
                >
                  <span style={{ color: palette.textMuted }}>{row.label}</span>
                  <span style={{ color: palette.text, fontWeight: 500, maxWidth: "62%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Theme + Logout row */}
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={toggleTheme}
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: 14,
                  border: `1px solid ${palette.border}`,
                  background: palette.surfaceMuted,
                  color: palette.text,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                }}
              >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
                {isDark ? "Light Mode" : "Dark Mode"}
              </button>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  style={{
                    flex: 1,
                    padding: "12px",
                    borderRadius: 14,
                    border: `1px solid ${palette.border}`,
                    background: palette.dangerSoft,
                    color: palette.danger,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 7,
                  }}
                >
                  <LogOut size={15} /> Log out
                </button>
              )}
            </div>
          </>
        ) : (
          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { key: "name", label: "Full Name", placeholder: "Your name" },
              { key: "userName", label: "Username", placeholder: "e.g. ashutosh_24" },
              { key: "hostelName", label: "Hostel", placeholder: "e.g. Hostel K" },
              { key: "collegeName", label: "College", placeholder: "e.g. NIT Jamshedpur" },
              { key: "phoneNo", label: "Phone", placeholder: "10-digit mobile number" },
            ].map((field) => (
              <div key={field.key}>
                <label style={{ display: "block", fontSize: 12, color: palette.textMuted, marginBottom: 5, fontWeight: 500 }}>
                  {field.label}
                </label>
                <input
                  value={form[field.key]}
                  onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "11px 13px",
                    borderRadius: 12,
                    border: `1px solid ${palette.border}`,
                    background: palette.bg,
                    color: palette.text,
                    fontSize: 14,
                    outline: "none",
                  }}
                />
              </div>
            ))}

            <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
              <button
                type="button"
                onClick={() => setEditing(false)}
                style={{
                  flex: 1,
                  padding: "12px",
                  borderRadius: 12,
                  border: `1px solid ${palette.border}`,
                  background: palette.surfaceMuted,
                  color: palette.text,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "12px",
                  borderRadius: 12,
                  border: "none",
                  background: palette.accent,
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.7 : 1,
                }}
              >
                <Check size={14} /> {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ProfileModal;
