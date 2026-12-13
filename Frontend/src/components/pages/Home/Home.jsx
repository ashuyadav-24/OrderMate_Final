import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { API } from "../../../api/api.js";
import { socket, ensureSocketConnected } from "../../../socket";
import { Bell, Plus, ShoppingBag, ChevronRight, MessageCircle } from "lucide-react";
import { usePushNotifications } from "../../../hooks/usePushNotifications";
import { useTabNotifications } from "../../../hooks/useTabNotifications";
import { useTheme } from "../../../context/ThemeContext.jsx";
import ThemeToggle from "../../ThemeToggle.jsx";
import BottomNav from "../../BottomNav.jsx";
import ProfileModal from "../../ProfileModal.jsx";

function Home() {
  const navigate = useNavigate();
  usePushNotifications();
  const { notify } = useTabNotifications();
  const { palette } = useTheme();

  const getStoredUser = () => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw || raw === "undefined" || raw === "null") return null;
      const p = JSON.parse(raw);
      return p._id ? p : p.user || null;
    } catch {
      return null;
    }
  };

  const [user, setUser] = useState(getStoredUser);
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showBell, setShowBell] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [toast, setToast] = useState(null);
  const bellRef = useRef(null);

  const showToast = (msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const fetchUser = async () => {
    try {
      const res = await API.get("/auth/me");
      setUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
    } catch {
      if (!getStoredUser()) navigate("/");
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await API.get("/requests/my-pending");
      setRequests(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders");
      setOrders(res.data || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    ensureSocketConnected();
    fetchUser();
    fetchRequests();
    fetchOrders();
    const interval = setInterval(() => {
      fetchRequests();
      fetchOrders();
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (user?._id) {
      ensureSocketConnected();
      socket.emit("joinUserRoom");
    }
  }, [user?._id]);

  useEffect(() => {
    const handleNewRequest = (data) => {
      showToast(`${data.name} wants to join your order`, "info");
      notify("New join request!");
      fetchRequests();
    };
    socket.on("newRequest", handleNewRequest);
    return () => socket.off("newRequest");
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setShowBell(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAccept = async (id, orderId) => {
    try {
      await API.patch(`/requests/${id}/accept`);
      fetchRequests();
      navigate(`/chat/${orderId}`);
    } catch {
      showToast("Failed to accept request", "error");
    }
  };

  const handleDecline = async (id) => {
    try {
      await API.patch(`/requests/${id}/decline`);
      fetchRequests();
      showToast("Request declined", "info");
    } catch {
      showToast("Failed to decline request", "error");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    socket.disconnect();
    navigate("/");
  };

  if (!user) {
    return (
      <div style={{ minHeight: "100dvh", background: palette.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: palette.textMuted, fontSize: 14 }}>Loading...</p>
      </div>
    );
  }

  const liveOrders = orders.filter((o) => o.status !== "closed");
  const myChats = liveOrders.filter((o) => {
    const isAdmin = String(o.admin?._id || o.admin) === String(user._id);
    const isMember = o.participants?.some((p) => String(p.userId?._id || p.userId) === String(user._id));
    return (isAdmin && o.isChatEnabled) || isMember;
  });

  const platformEmoji = {
    instamart: "🛒",
    blinkit: "💛",
    zepto: "⚡",
    amazon: "📦",
    flipkart: "🛍️",
    bigbasket: "🧺",
    jiomart: "🔵",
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
            background: toast.type === "error" ? palette.danger : palette.accent,
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 500,
            boxShadow: palette.shadow,
            maxWidth: "88vw",
            textAlign: "center",
          }}
        >
          {toast.msg}
        </div>
      )}

      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        user={user}
        onUserUpdated={(updated) => setUser(updated)}
        onToast={showToast}
        onLogout={handleLogout}
      />

      {/* Mobile-first centered shell */}
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "18px 18px 20px" }}>
        {/* Minimal Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18 }}>🍜</span>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 800, letterSpacing: "-0.4px", color: palette.text }}>
              OrderMate
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ThemeToggle />
            <div ref={bellRef} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setShowBell(!showBell)}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  border: `1px solid ${palette.border}`,
                  background: palette.surface,
                  color: palette.text,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  position: "relative",
                }}
                title="Join Requests"
              >
                <Bell size={17} />
                {requests.length > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: -3,
                      right: -3,
                      width: 17,
                      height: 17,
                      borderRadius: "50%",
                      background: palette.danger,
                      color: "#fff",
                      fontSize: 10,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {requests.length}
                  </span>
                )}
              </button>

              {showBell && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 8px)",
                    width: 280,
                    background: palette.surface,
                    border: `1px solid ${palette.border}`,
                    borderRadius: 16,
                    padding: 14,
                    zIndex: 100,
                    boxShadow: "0 16px 40px rgba(0,0,0,0.16)",
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: palette.textMuted, marginBottom: 10 }}>
                    Join Requests
                  </div>
                  {requests.length === 0 ? (
                    <p style={{ fontSize: 13, color: palette.textMuted, margin: 0 }}>No pending requests</p>
                  ) : (
                    requests.map((req) => (
                      <div key={req._id} style={{ paddingBottom: 10, marginBottom: 10, borderBottom: `1px solid ${palette.border}` }}>
                        <div style={{ fontSize: 13, color: palette.text }}>
                          <strong>{req.userId?.name}</strong> → {req.orderId?.platform}
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                          <button
                            onClick={() => handleAccept(req._id, req.orderId._id)}
                            style={{
                              flex: 1, padding: "7px", borderRadius: 9, border: "none",
                              background: palette.accent, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer",
                            }}
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleDecline(req._id)}
                            style={{
                              flex: 1, padding: "7px", borderRadius: 9, border: `1px solid ${palette.border}`,
                              background: palette.surfaceMuted, color: palette.textMuted, fontSize: 12, fontWeight: 600, cursor: "pointer",
                            }}
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Calm Greeting Card */}
        <div
          style={{
            background: palette.surface,
            border: `1px solid ${palette.border}`,
            borderRadius: 20,
            padding: "20px",
            marginBottom: 16,
            boxShadow: palette.shadow,
          }}
        >
          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 800, letterSpacing: "-0.5px", color: palette.text }}>
            Hey, {user.name?.split(" ")[0] || "there"} 👋
          </div>
          <div style={{ fontSize: 13, color: palette.textMuted, marginTop: 4 }}>
            {user.hostelName ? `🏠 ${user.hostelName} · ` : ""}
            {user.collegeName || "Late-night snack or chai run"}
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
              marginTop: 16,
              paddingTop: 14,
              borderTop: `1px solid ${palette.border}`,
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: palette.accentText }}>{liveOrders.length}</div>
              <div style={{ fontSize: 12, color: palette.textMuted }}>Open orders</div>
            </div>
            <div style={{ width: 1, background: palette.border }} />
            <div style={{ flex: 1, paddingLeft: 6 }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: palette.text }}>{myChats.length}</div>
              <div style={{ fontSize: 12, color: palette.textMuted }}>Active chats</div>
            </div>
          </div>
        </div>

        {/* Two Clean Primary Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 22 }}>
          <button
            type="button"
            onClick={() => navigate("/create-order")}
            style={{
              width: "100%",
              padding: "16px 18px",
              borderRadius: 18,
              border: "none",
              background: palette.accent,
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              textAlign: "left",
              boxShadow: palette.shadow,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Plus size={20} />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>Start a Group Order</div>
                <div style={{ fontSize: 12, opacity: 0.88, marginTop: 2 }}>Pool carts & split delivery fees</div>
              </div>
            </div>
            <ChevronRight size={18} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/active-orders")}
            style={{
              width: "100%",
              padding: "16px 18px",
              borderRadius: 18,
              border: `1px solid ${palette.border}`,
              background: palette.surface,
              color: palette.text,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              textAlign: "left",
              boxShadow: palette.shadow,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: palette.accentSoft,
                  color: palette.accentText,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ShoppingBag size={19} />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>Browse Active Orders</div>
                <div style={{ fontSize: 12, color: palette.textMuted, marginTop: 2 }}>
                  {liveOrders.length > 0 ? `${liveOrders.length} ongoing in your hostel` : "See ongoing hostel carts"}
                </div>
              </div>
            </div>
            <ChevronRight size={18} color={palette.textMuted} />
          </button>
        </div>

        {/* Active Chats (only shown if user has any) */}
        {myChats.length > 0 && (
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: palette.textMuted, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10 }}>
              Your Active Chats
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {myChats.slice(0, 3).map((order) => (
                <button
                  key={order._id}
                  type="button"
                  onClick={() => navigate(`/chat/${order._id}`)}
                  style={{
                    width: "100%",
                    padding: "13px 15px",
                    borderRadius: 16,
                    border: `1px solid ${palette.border}`,
                    background: palette.surface,
                    color: palette.text,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 18 }}>{platformEmoji[order.platform?.toLowerCase()] || "🛒"}</span>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontSize: 14, fontWeight: 600, textTransform: "capitalize" }}>{order.platform}</div>
                      <div style={{ fontSize: 12, color: palette.textMuted }}>Hostel {order.hostel}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, color: palette.accentText, fontSize: 12, fontWeight: 600 }}>
                    <MessageCircle size={15} /> Open
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <BottomNav onOpenProfile={() => setShowProfile(true)} />
    </div>
  );
}

export default Home;
