import { useState, useEffect } from "react";
import { X, Edit3, Check, Building2, Home as HomeIcon, Mail, AtSign, Phone, User } from "lucide-react";
import { API } from "../api/api.js";

function ProfileModal({ isOpen, onClose, user, onUserUpdated, onToast }) {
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
      onToast?.("Profile updated!", "success");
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
        background: "rgba(4, 4, 10, 0.78)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 430,
          background: "linear-gradient(160deg, rgba(20, 20, 34, 0.98), rgba(10, 10, 18, 0.99))",
          border: "1px solid rgba(139, 92, 246, 0.28)",
          borderRadius: 24,
          padding: 26,
          boxShadow: "0 30px 80px rgba(0, 0, 0, 0.7)",
          position: "relative",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "#e2e8f0" }}>
            My Profile
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 12px",
                  borderRadius: 10,
                  border: "1px solid rgba(139, 92, 246, 0.3)",
                  background: "rgba(139, 92, 246, 0.14)",
                  color: "#c4b5fd",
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
                border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.04)",
                color: "#94a3b8",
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

        {/* Avatar & Identity */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 22 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 18,
              background: "linear-gradient(135deg, #8b5cf6, #3b82f6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              fontSize: 21,
              color: "#fff",
              flexShrink: 0,
              boxShadow: "0 8px 24px rgba(124, 58, 237, 0.35)",
            }}
          >
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 18, color: "#f8fafc" }}>
              {user.name || "OrderMate User"}
            </div>
            <div style={{ fontSize: 13, color: "#a78bfa", marginTop: 2 }}>
              @{user.userName || "username"}
            </div>
            {user.hostelName && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  marginTop: 6,
                  padding: "3px 9px",
                  borderRadius: 20,
                  background: "rgba(16, 185, 129, 0.14)",
                  border: "1px solid rgba(16, 185, 129, 0.28)",
                  color: "#34d399",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                <HomeIcon size={11} /> {user.hostelName}
              </div>
            )}
          </div>
        </div>

        {!editing ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { icon: <User size={15} color="#a78bfa" />, label: "Full Name", value: user.name || "Not set" },
              { icon: <AtSign size={15} color="#60a5fa" />, label: "Username", value: user.userName ? `@${user.userName}` : "Not set" },
              { icon: <HomeIcon size={15} color="#34d399" />, label: "Hostel", value: user.hostelName || "Not set" },
              { icon: <Building2 size={15} color="#f59e0b" />, label: "College", value: user.collegeName || "Not set" },
              { icon: <Mail size={15} color="#94a3b8" />, label: "Email", value: user.email || "Not set" },
              { icon: <Phone size={15} color="#f472b6" />, label: "Phone", value: user.phoneNo || "Not set" },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "11px 14px",
                  borderRadius: 14,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 9, color: "#94a3b8", fontSize: 12 }}>
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                <span style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 500, maxWidth: "60%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { key: "name", label: "Full Name", placeholder: "Your name" },
              { key: "userName", label: "Username", placeholder: "e.g. ashutosh_24" },
              { key: "hostelName", label: "Hostel", placeholder: "e.g. Hostel K / Meghe" },
              { key: "collegeName", label: "College", placeholder: "e.g. NIT Jamshedpur" },
              { key: "phoneNo", label: "Phone Number", placeholder: "10-digit mobile number" },
            ].map((field) => (
              <div key={field.key}>
                <label style={{ display: "block", fontSize: 11, color: "#94a3b8", marginBottom: 5, fontWeight: 500 }}>
                  {field.label}
                </label>
                <input
                  value={form[field.key]}
                  onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "10px 13px",
                    borderRadius: 12,
                    border: "1px solid rgba(255,255,255,0.1)",
                    background: "rgba(255,255,255,0.04)",
                    color: "#f1f5f9",
                    fontSize: 13,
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
                  padding: "11px",
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.04)",
                  color: "#94a3b8",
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
                  padding: "11px",
                  borderRadius: 12,
                  border: "none",
                  background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.7 : 1,
                }}
              >
                <Check size={14} /> {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ProfileModal;
