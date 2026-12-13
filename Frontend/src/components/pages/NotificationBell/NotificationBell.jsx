import { useEffect, useRef, useState } from "react";
import { Bell, Check, X } from "lucide-react";
import { API } from "../../../api/api";
import { socket, ensureSocketConnected } from "../../../socket";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../../context/ThemeContext.jsx";

function NotificationBell({ onHero = false }) {
  const [requests, setRequests] = useState([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const bellRef = useRef(null);
  const navigate = useNavigate();
  const { palette, isDark } = useTheme();

  const showToast = (msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchRequests = async () => {
    try {
      const res = await API.get("/requests/my-pending");
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    ensureSocketConnected();
    fetchRequests();
    const interval = setInterval(fetchRequests, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleNewReq = ({ name, userName }) => {
      showToast(`${name} (@${userName}) wants to join`, "info");
      fetchRequests();
    };
    socket.on("newRequest", handleNewReq);
    return () => socket.off("newRequest", handleNewReq);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleAccept = async (req) => {
    try {
      await API.patch(`/requests/${req._id}/accept`);
      fetchRequests();
      setOpen(false);
      if (req.orderId?._id) {
        navigate(`/chat/${req.orderId._id}`);
      }
    } catch {
      showToast("Failed to accept", "error");
    }
  };

  const handleDecline = async (req) => {
    try {
      await API.patch(`/requests/${req._id}/decline`);
      fetchRequests();
      showToast("Request declined");
    } catch {
      showToast("Failed to decline", "error");
    }
  };

  return (
    <>
      {toast && (
        <div
          className="om-pop"
          style={{
            position: "fixed",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 9999,
            padding: "10px 18px",
            borderRadius: 14,
            background: toast.type === "error" ? palette.danger : palette.accent,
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

      <div ref={bellRef} style={{ position: "relative" }}>
        <button
          type="button"
          className="om-tap"
          onClick={() => setOpen(!open)}
          title="Join Requests"
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            border: onHero
              ? "1px solid rgba(255,255,255,0.28)"
              : `1px solid ${palette.border}`,
            background: onHero
              ? "rgba(255,255,255,0.16)"
              : palette.surface,
            backdropFilter: "blur(12px)",
            color: onHero ? "#FFFFFF" : palette.text,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            position: "relative",
          }}
        >
          <Bell size={17} />
          {requests.length > 0 && (
            <span
              style={{
                position: "absolute",
                top: -2,
                right: -2,
                width: 17,
                height: 17,
                borderRadius: "50%",
                background: "#EF4444",
                color: "#FFFFFF",
                fontSize: 10,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: `2px solid ${isDark ? "#0D0B10" : "#FFFFFF"}`,
              }}
            >
              {requests.length}
            </span>
          )}
        </button>

        {open && (
          <div
            className="om-pop"
            style={{
              position: "absolute",
              right: 0,
              top: "calc(100% + 10px)",
              width: 290,
              background: palette.surface,
              border: `1px solid ${palette.border}`,
              borderRadius: 20,
              padding: 16,
              zIndex: 500,
              boxShadow: isDark
                ? "0 20px 50px rgba(0,0,0,0.65)"
                : "0 18px 42px rgba(23,21,19,0.14)",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 700, color: palette.text }}>
                Join Requests
              </span>
              {requests.length > 0 && (
                <span style={{ fontSize: 11, fontWeight: 700, color: palette.accentText, background: palette.accentSoft, padding: "2px 8px", borderRadius: 999 }}>
                  {requests.length} new
                </span>
              )}
            </div>

            {requests.length === 0 ? (
              <p style={{ fontSize: 13, color: palette.textMuted, margin: 0, padding: "8px 0" }}>
                No pending requests right now.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {requests.map((req, idx) => (
                  <div
                    key={req._id}
                    style={{
                      paddingBottom: idx < requests.length - 1 ? 12 : 0,
                      borderBottom: idx < requests.length - 1 ? `1px solid ${palette.border}` : "none",
                    }}
                  >
                    <div style={{ fontSize: 13, color: palette.text, lineHeight: 1.45 }}>
                      <strong>{req.userId?.name || "Someone"}</strong>{" "}
                      <span style={{ color: palette.textMuted }}>wants to join</span>{" "}
                      <span style={{ color: palette.accentText, fontWeight: 700, textTransform: "capitalize" }}>
                        {req.orderId?.platform}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 9 }}>
                      <button
                        type="button"
                        className="om-tap"
                        onClick={() => handleAccept(req)}
                        style={{
                          flex: 1,
                          padding: "8px",
                          borderRadius: 11,
                          border: "none",
                          background: palette.accent,
                          color: "#FFFFFF",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 4,
                        }}
                      >
                        <Check size={13} /> Accept
                      </button>
                      <button
                        type="button"
                        className="om-tap"
                        onClick={() => handleDecline(req)}
                        style={{
                          flex: 1,
                          padding: "8px",
                          borderRadius: 11,
                          border: `1px solid ${palette.border}`,
                          background: palette.surfaceMuted,
                          color: palette.textMuted,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 4,
                        }}
                      >
                        <X size={13} /> Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default NotificationBell;
