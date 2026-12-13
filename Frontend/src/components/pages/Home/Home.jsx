import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { API } from "../../../api/api.js";
import { socket, ensureSocketConnected } from "../../../socket";
import { Plus, ShoppingBag, ChevronRight, MessageCircle } from "lucide-react";
import { usePushNotifications } from "../../../hooks/usePushNotifications";
import { useTabNotifications } from "../../../hooks/useTabNotifications";
import { useTheme } from "../../../context/ThemeContext.jsx";
import ThemeToggle from "../../ThemeToggle.jsx";
import BottomNav from "../../BottomNav.jsx";
import ProfileModal from "../../ProfileModal.jsx";
import NotificationBell from "../NotificationBell/NotificationBell.jsx";

function Home() {
  const navigate = useNavigate();
  usePushNotifications();
  const { notify } = useTabNotifications();
  const { palette, isDark } = useTheme();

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
  const [orders, setOrders] = useState([]);
  const [showProfile, setShowProfile] = useState(false);
  const [toast, setToast] = useState(null);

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

  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders");
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    ensureSocketConnected();
    fetchUser();
    fetchOrders();
    const interval = setInterval(fetchOrders, 4500);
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
    };
    socket.on("newRequest", handleNewRequest);
    return () => socket.off("newRequest");
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    socket.disconnect();
    navigate("/");
  };

  if (!user) {
    return (
      <div style={{ minHeight: "100dvh", background: palette.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: palette.textMuted, fontSize: 14 }}>Loading OrderMate...</p>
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
        paddingBottom: 100,
        position: "relative",
      }}
    >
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

      {/* Mobile-first shell */}
      <div style={{ maxWidth: 480, margin: "0 auto", position: "relative" }}>
        {/* Gradient Hero Header (inspired by warm ember + editorial contrast) */}
        <div
          style={{
            background: palette.heroGradient,
            padding: "18px 18px 26px",
            borderRadius: isDark ? 0 : "0 0 28px 28px",
            color: isDark ? palette.text : "#FFFFFF",
            marginBottom: 18,
          }}
        >
          {/* Top Bar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 11,
                  background: "rgba(255,255,255,0.2)",
                  backdropFilter: "blur(10px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 17,
                }}
              >
                🍜
              </div>
              <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 19, fontWeight: 800, letterSpacing: "-0.3px", color: "#FFFFFF" }}>
                OrderMate
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ThemeToggle />
              <NotificationBell onHero={true} />
            </div>
          </div>

          {/* Greeting */}
          <div className="om-fade-up">
            <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.9, marginBottom: 4 }}>
              {user.hostelName ? `🏠 Hostel ${user.hostelName} · ` : ""}
              {user.collegeName || "NIT Jamshedpur"}
            </div>
            <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 28, fontWeight: 800, margin: 0, letterSpacing: "-0.6px", color: "#FFFFFF" }}>
              Hey, {user.name?.split(" ")[0] || "there"} 👋
            </h1>

            {/* Frosted Live Pills */}
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <div
                style={{
                  flex: 1,
                  background: isDark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.18)",
                  backdropFilter: "blur(14px)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: 16,
                  padding: "11px 14px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "rgba(255,255,255,0.85)" }}>
                  <span className="om-live-dot" style={{ background: "#4ADE80" }} />
                  Open Orders
                </div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 800, color: "#FFFFFF", marginTop: 2 }}>
                  {liveOrders.length}
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  background: isDark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.18)",
                  backdropFilter: "blur(14px)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: 16,
                  padding: "11px 14px",
                }}
              >
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.85)" }}>Active Chats</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 800, color: "#FFFFFF", marginTop: 2 }}>
                  {myChats.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ padding: "0 18px" }}>
          {/* Primary Actions */}
          <div className="om-fade-up om-delay-1" style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 22 }}>
            <button
              type="button"
              className="om-tap"
              onClick={() => navigate("/create-order")}
              style={{
                width: "100%",
                padding: "17px 18px",
                borderRadius: 20,
                border: "none",
                background: palette.accentDark,
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "pointer",
                textAlign: "left",
                boxShadow: palette.shadow,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 14,
                    background: "rgba(255,255,255,0.16)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Plus size={20} />
                </div>
                <div>
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700 }}>
                    Start a Group Order
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>
                    Pool carts &amp; skip delivery fees
                  </div>
                </div>
              </div>
              <ChevronRight size={18} />
            </button>

            <button
              type="button"
              className="om-tap"
              onClick={() => navigate("/active-orders")}
              style={{
                width: "100%",
                padding: "17px 18px",
                borderRadius: 20,
                border: `1px solid ${palette.border}`,
                background: palette.surfaceGlass,
                backdropFilter: "blur(14px)",
                color: palette.text,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "pointer",
                textAlign: "left",
                boxShadow: palette.shadow,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 14,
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
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700 }}>
                    Browse Active Orders
                  </div>
                  <div style={{ fontSize: 12, color: palette.textMuted, marginTop: 2 }}>
                    {liveOrders.length > 0 ? `${liveOrders.length} live in your hostel` : "Check ongoing hostel carts"}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} color={palette.textMuted} />
            </button>
          </div>

          {/* Active Chats */}
          {myChats.length > 0 && (
            <div className="om-fade-up om-delay-2" style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: palette.textMuted, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 10 }}>
                Your Active Chats
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {myChats.slice(0, 3).map((order) => (
                  <button
                    key={order._id}
                    type="button"
                    className="om-tap"
                    onClick={() => navigate(`/chat/${order._id}`)}
                    style={{
                      width: "100%",
                      padding: "14px 16px",
                      borderRadius: 18,
                      border: `1px solid ${palette.border}`,
                      background: palette.surface,
                      color: palette.text,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      cursor: "pointer",
                      boxShadow: palette.shadow,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                      <span style={{ fontSize: 20 }}>{platformEmoji[order.platform?.toLowerCase()] || "🛒"}</span>
                      <div style={{ textAlign: "left" }}>
                        <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 15, fontWeight: 700, textTransform: "capitalize" }}>
                          {order.platform}
                        </div>
                        <div style={{ fontSize: 12, color: palette.textMuted }}>Hostel {order.hostel}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, color: palette.accentText, fontSize: 12, fontWeight: 700, background: palette.accentSoft, padding: "6px 11px", borderRadius: 999 }}>
                      <MessageCircle size={14} /> Open
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Brand Footer */}
          <div className="om-fade-up om-delay-3" style={{ textAlign: "center", padding: "14px 0 8px" }}>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: 15, color: palette.accentText }}>
              OrderMate
            </div>
            <div style={{ fontSize: 11, color: palette.textMuted, marginTop: 2 }}>
              Order together. Save together.
            </div>
          </div>
        </div>
      </div>

      <BottomNav onOpenProfile={() => setShowProfile(true)} />
    </div>
  );
}

export default Home;
