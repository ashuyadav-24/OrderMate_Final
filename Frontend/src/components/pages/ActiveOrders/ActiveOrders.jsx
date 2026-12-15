import { useEffect, useState } from "react";
import { API } from "../../../api/api";
import { useNavigate } from "react-router-dom";
import { socket, ensureSocketConnected } from "../../../socket";
import NotificationBell from "../NotificationBell/NotificationBell.jsx";
import { useTabNotifications } from "../../../hooks/useTabNotifications.js";
import { useTheme } from "../../../context/ThemeContext.jsx";
import ThemeToggle from "../../ThemeToggle.jsx";
import BottomNav from "../../BottomNav.jsx";
import ProfileModal from "../../ProfileModal.jsx";
import BrandLogo from "../../BrandLogo.jsx";
import { Search, Users, Clock, MessageCircle, ShoppingBag } from "lucide-react";

function ActiveOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("all");
  const [showProfile, setShowProfile] = useState(false);
  const [requestedIds, setRequestedIds] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("requestedIds") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [time, setTime] = useState(Date.now());
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();
  const { notify } = useTabNotifications();
  const { palette, isDark } = useTheme();

  const getUser = () => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw || raw === "undefined" || raw === "null") return {};
      const p = JSON.parse(raw);
      return p?._id ? p : p?.user || {};
    } catch {
      return {};
    }
  };

  const [user, setUser] = useState(getUser);

  const showToast = (msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    localStorage.setItem("requestedIds", JSON.stringify(requestedIds));
  }, [requestedIds]);

  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders");
      const fetchedOrders = Array.isArray(res.data) ? res.data : [];
      setOrders(fetchedOrders);
      setLoading(false);

      setRequestedIds((prev) =>
        prev.filter((id) => {
          const order = fetchedOrders.find((o) => o._id === id);
          if (!order) return false;
          const alreadyIn = order.participants?.some(
            (p) => String(p.userId?._id || p.userId) === String(user?._id)
          );
          return !alreadyIn;
        })
      );
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    ensureSocketConnected();
    fetchOrders();
    const interval = setInterval(fetchOrders, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user?._id) return;
    ensureSocketConnected();
    socket.emit("joinUserRoom");

    const handleAccepted = async ({ orderId }) => {
      showToast("Request accepted! Open chat", "success");
      notify("Request accepted! Open chat →");
      setRequestedIds((prev) => prev.filter((id) => id !== orderId));
      await fetchOrders();
    };

    const handleDeclined = ({ orderId }) => {
      showToast("Request declined", "error");
      setRequestedIds((prev) => prev.filter((id) => id !== orderId));
    };

    socket.on("requestAccepted", handleAccepted);
    socket.on("requestDeclined", handleDeclined);

    return () => {
      socket.off("requestAccepted", handleAccepted);
      socket.off("requestDeclined", handleDeclined);
    };
  }, [user?._id]);

  const getTimeLeft = (expiresAt) => {
    const diff = new Date(expiresAt) - time;
    if (diff <= 0) return "Expired";
    const min = Math.floor(diff / 60000);
    const sec = Math.floor((diff % 60000) / 1000);
    return `${min}m ${sec}s`;
  };

  const isParticipant = (order) =>
    order.participants?.some(
      (p) => String(p.userId?._id || p.userId) === String(user?._id)
    );

  const isAdmin = (order) =>
    String(order.admin?._id || order.admin) === String(user?._id);

  const handleJoin = async (orderId) => {
    try {
      await API.post("/requests/send", { orderId, amount: 0 });
      setRequestedIds((prev) => (prev.includes(orderId) ? prev : [...prev, orderId]));
      showToast("Request sent to admin");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to join", "error");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    socket.disconnect();
    navigate("/");
  };

  const platformEmoji = {
    instamart: "🛒",
    blinkit: "💛",
    zepto: "⚡",
    amazon: "📦",
    flipkart: "🛍️",
    bigbasket: "🧺",
    jiomart: "🔵",
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSegment =
      segment === "all"
        ? true
        : segment === "mine"
        ? isAdmin(order) || isParticipant(order)
        : order.status === "open";

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (order.platform || "").toLowerCase().includes(q) ||
      (order.hostel || "").toLowerCase().includes(q) ||
      (order.admin?.userName || "").toLowerCase().includes(q);

    return matchesSegment && matchesSearch;
  });

  return (
    <div
      style={{
        minHeight: "100dvh",
        background: palette.bg,
        color: palette.text,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        paddingBottom: 100,
        position: "relative",
      }}
    >
      {/* Subtle top glow in dark mode */}
      {isDark && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: 240,
            background: palette.heroGradient,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}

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

      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        user={user}
        onUserUpdated={(updated) => setUser(updated)}
        onToast={showToast}
        onLogout={handleLogout}
      />

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "18px 18px 20px", position: "relative", zIndex: 2 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
              <BrandLogo size={18} />
              <span style={{ fontSize: 11, fontWeight: 700, color: palette.accentText, letterSpacing: 0.5 }}>
                ORDERMATE
              </span>
            </div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 23, fontWeight: 800, letterSpacing: "-0.4px", color: palette.text }}>
              Active Orders
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ThemeToggle />
            <NotificationBell />
          </div>
        </div>

        {/* Search */}
        <div style={{ position: "relative", marginBottom: 12 }}>
          <Search
            size={15}
            color={palette.textMuted}
            style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search platform, hostel, or @user"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "11px 14px 11px 40px",
              borderRadius: 15,
              border: `1px solid ${palette.border}`,
              background: palette.surface,
              color: palette.text,
              fontSize: 14,
              outline: "none",
            }}
          />
        </div>

        {/* 3 Clean Segment Pills */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 18,
          }}
        >
          {[
            { id: "all", label: "All" },
            { id: "mine", label: "My Chats" },
            { id: "open", label: "Open" },
          ].map((tab) => {
            const active = segment === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className="om-tap"
                onClick={() => setSegment(tab.id)}
                style={{
                  flex: 1,
                  padding: "9px 0",
                  borderRadius: 999,
                  border: active ? "none" : `1px solid ${palette.border}`,
                  background: active ? palette.accentDark : palette.surface,
                  color: active ? "#FFFFFF" : palette.textMuted,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: active ? palette.shadow : "none",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Orders List */}
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  borderRadius: 20,
                  padding: 18,
                  background: palette.surface,
                  border: `1px solid ${palette.border}`,
                  opacity: 0.55,
                }}
              >
                <div style={{ height: 16, width: "40%", background: palette.surfaceMuted, borderRadius: 6, marginBottom: 12 }} />
                <div style={{ height: 5, background: palette.surfaceMuted, borderRadius: 4, marginBottom: 12 }} />
                <div style={{ height: 38, background: palette.surfaceMuted, borderRadius: 12 }} />
              </div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div
            className="om-fade-up"
            style={{
              textAlign: "center",
              padding: "46px 22px",
              borderRadius: 24,
              background: palette.surface,
              border: `1px solid ${palette.border}`,
              boxShadow: palette.shadow,
              marginTop: 12,
            }}
          >
            <div style={{
              width: 48, height: 48, borderRadius: 16, background: palette.accentSoft,
              color: palette.accentText, display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 12px",
            }}>
              <ShoppingBag size={22} />
            </div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 700, color: palette.text }}>
              {orders.length === 0 ? "No active orders yet" : "No matching orders"}
            </div>
            <div style={{ fontSize: 13, color: palette.textMuted, marginTop: 5, marginBottom: 20 }}>
              {orders.length === 0
                ? "Start a group order and invite your hostelmates."
                : "Try a different search or filter tab."}
            </div>
            <button
              type="button"
              className="om-tap"
              onClick={() => (orders.length === 0 ? navigate("/create-order") : (setSearch(""), setSegment("all")))}
              style={{
                padding: "12px 22px",
                borderRadius: 14,
                border: "none",
                background: palette.accent,
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {orders.length === 0 ? "+ Create Order" : "Show All"}
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            {filteredOrders.map((order, idx) => {
              const admin = isAdmin(order);
              const participant = isParticipant(order);
              const requested = requestedIds.includes(order._id);
              const isClosed = order.status === "closed";
              const chatReady = order.isChatEnabled === true;

              let label, variant, disabled, action;
              if (isClosed) {
                label = "Closed";
                variant = "muted";
                disabled = true;
              } else if (admin && chatReady) {
                label = "Open Chat";
                variant = "chat";
                disabled = false;
                action = () => navigate(`/chat/${order._id}`);
              } else if (admin) {
                label = "Waiting for members";
                variant = "muted";
                disabled = true;
              } else if (participant) {
                label = "Open Chat";
                variant = "chat";
                disabled = false;
                action = () => navigate(`/chat/${order._id}`);
              } else if (requested) {
                label = "Pending approval";
                variant = "muted";
                disabled = true;
              } else {
                label = "Join Order";
                variant = "primary";
                disabled = false;
                action = () => handleJoin(order._id);
              }

              const progress = Math.min(100, ((order.currentAmount || 0) / (order.targetAmount || 1)) * 100);
              const timeLeft = getTimeLeft(order.expiresAt);

              return (
                <div
                  key={order._id}
                  className="om-fade-up"
                  style={{
                    animationDelay: `${Math.min(idx, 5) * 0.05}s`,
                    background: palette.surface,
                    border: `1px solid ${palette.border}`,
                    borderRadius: 20,
                    padding: 17,
                    boxShadow: palette.shadow,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 17, fontWeight: 700, textTransform: "capitalize", color: palette.text }}>
                        {platformEmoji[order.platform?.toLowerCase()] || "🛒"} {order.platform}
                      </div>
                      <div style={{ fontSize: 12, color: palette.textMuted, marginTop: 2 }}>
                        Hostel {order.hostel} {order.admin?.userName ? `· @${order.admin.userName}` : ""}
                      </div>
                    </div>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "4px 10px",
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 700,
                        background: order.status === "closed" ? palette.surfaceMuted : palette.accentSoft,
                        color: order.status === "closed" ? palette.textMuted : palette.accentText,
                        textTransform: "capitalize",
                      }}
                    >
                      {order.status !== "closed" && (
                        <span className="om-live-dot" style={{ background: palette.accent, width: 6, height: 6 }} />
                      )}
                      {order.status}
                    </span>
                  </div>

                  <div style={{ height: 6, background: palette.surfaceMuted, borderRadius: 6, margin: "13px 0 8px", overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${progress}%`,
                        background: palette.accent,
                        borderRadius: 6,
                        transition: "width 0.4s ease",
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 10 }}>
                    <span style={{ color: palette.accentText, fontWeight: 700 }}>
                      Need ₹{Math.max(0, (order.targetAmount || 0) - (order.currentAmount || 0))} more
                    </span>
                    <span style={{ color: palette.textMuted }}>Target ₹{order.targetAmount}</span>
                  </div>

                  <div style={{ display: "flex", gap: 14, fontSize: 12, color: palette.textMuted, marginBottom: 13 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Users size={13} /> {order.participants?.length || 0} joined
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: timeLeft === "Expired" ? palette.danger : palette.textMuted }}>
                      <Clock size={13} /> {timeLeft}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="om-tap"
                    onClick={action}
                    disabled={disabled}
                    style={{
                      width: "100%",
                      padding: "12px",
                      borderRadius: 14,
                      border: variant === "muted" ? `1px solid ${palette.border}` : "none",
                      background:
                        variant === "primary"
                          ? palette.accentDark
                          : variant === "chat"
                          ? palette.accent
                          : palette.surfaceMuted,
                      color:
                        variant === "muted"
                          ? palette.textMuted
                          : "#FFFFFF",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: disabled ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    {variant === "chat" && <MessageCircle size={15} />}
                    <span>{label}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BottomNav onOpenProfile={() => setShowProfile(true)} />
    </div>
  );
}

export default ActiveOrders;
