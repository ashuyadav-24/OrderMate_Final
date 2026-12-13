import { useEffect, useState } from "react";
import { API } from "../../../api/api";
import { useNavigate } from "react-router-dom";
import { socket, ensureSocketConnected } from "../../../socket";
import NotificationBell from "../NotificationBell/NotificationBell.jsx";
import { useTabNotifications } from "../../../hooks/useTabNotifications.js";
import ProfileModal from "../../ProfileModal.jsx";
import { Search, Plus, Home as HomeIcon, Users, Clock, MessageCircle } from "lucide-react";

function ActiveOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showProfile, setShowProfile] = useState(false);
  const [requestedIds, setRequestedIds] = useState(
    () => JSON.parse(localStorage.getItem("requestedIds") || "[]")
  );
  const [time, setTime] = useState(Date.now());
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();
  const { notify } = useTabNotifications();

  const getUser = () => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw || raw === "undefined" || raw === "null") return {};
      const p = JSON.parse(raw);
      return p._id ? p : p.user || p;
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
      const fetchedOrders = res.data || [];
      setOrders(fetchedOrders);
      setLoading(false);

      setRequestedIds((prev) =>
        prev.filter((id) => {
          const order = fetchedOrders.find((o) => o._id === id);
          if (!order) return false;
          const alreadyIn = order.participants?.some(
            (p) => String(p.userId?._id || p.userId) === String(user._id)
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
    if (!user._id) return;
    ensureSocketConnected();
    socket.emit("joinUserRoom");

    const handleAccepted = async ({ orderId }) => {
      showToast("🎉 Request accepted! You can now start the chat.", "success");
      notify("Request accepted! Open chat →");
      setRequestedIds((prev) => prev.filter((id) => id !== orderId));
      await fetchOrders();
    };

    const handleDeclined = ({ orderId }) => {
      showToast("❌ Request declined", "error");
      setRequestedIds((prev) => prev.filter((id) => id !== orderId));
    };

    socket.on("requestAccepted", handleAccepted);
    socket.on("requestDeclined", handleDeclined);

    return () => {
      socket.off("requestAccepted", handleAccepted);
      socket.off("requestDeclined", handleDeclined);
    };
  }, [user._id]);

  const getTimeLeft = (expiresAt) => {
    const diff = new Date(expiresAt) - time;
    if (diff <= 0) return "Expired";
    const min = Math.floor(diff / 60000);
    const sec = Math.floor((diff % 60000) / 1000);
    return `${min}m ${sec}s`;
  };

  const isParticipant = (order) =>
    order.participants?.some(
      (p) => String(p.userId?._id || p.userId) === String(user._id)
    );

  const isAdmin = (order) =>
    String(order.admin?._id || order.admin) === String(user._id);

  const handleJoin = async (orderId) => {
    try {
      await API.post("/requests/send", { orderId, amount: 0 });
      setRequestedIds((prev) => (prev.includes(orderId) ? prev : [...prev, orderId]));
      showToast("⏳ Request sent to admin");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to join", "error");
    }
  };

  const statusColor = (status) => {
    if (status === "open") return { bg: "rgba(5,150,105,0.16)", color: "#34d399", border: "rgba(52,211,153,0.28)" };
    if (status === "matched") return { bg: "rgba(59,130,246,0.16)", color: "#60a5fa", border: "rgba(96,165,250,0.28)" };
    return { bg: "rgba(255,255,255,0.05)", color: "#64748b", border: "rgba(255,255,255,0.08)" };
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

  const initials = (user.name || user.userName || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const filteredOrders = orders.filter((order) => {
    const plat = (order.platform || "").toLowerCase();
    const matchesFilter =
      filter === "all"
        ? true
        : filter === "mine"
        ? isAdmin(order) || isParticipant(order)
        : plat === filter;

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      plat.includes(q) ||
      (order.hostel || "").toLowerCase().includes(q) ||
      (order.admin?.userName || "").toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  const filterChips = [
    { id: "all", label: "All" },
    { id: "mine", label: "My Chats" },
    { id: "instamart", label: "🛒 Instamart" },
    { id: "blinkit", label: "💛 Blinkit" },
    { id: "zepto", label: "⚡ Zepto" },
    { id: "amazon", label: "📦 Amazon" },
    { id: "flipkart", label: "🛍️ Flipkart" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#07070e", padding: "24px 20px 40px", position: "relative", fontFamily: "'DM Sans', sans-serif", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600;700&display=swap');

        .ao-grid {
          position: fixed; inset: 0;
          background-image:
            linear-gradient(rgba(139,92,246,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139,92,246,0.035) 1px, transparent 1px);
          background-size: 48px 48px; pointer-events: none;
        }
        .ao-orb {
          position: fixed; top: -100px; right: -100px; width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(109,40,217,0.22) 0%, transparent 70%);
          pointer-events: none;
        }
        .ao-container {
          max-width: 1040px; margin: 0 auto; position: relative; z-index: 5;
        }
        .ao-title {
          font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; color: #f8fafc; letter-spacing: -0.5px;
        }
        .ao-orders-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px;
        }
        .ao-card {
          background: rgba(14,14,24,0.85); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px; padding: 20px; position: relative; transition: all 0.2s ease; overflow: hidden;
        }
        .ao-card:hover { border-color: rgba(139,92,246,0.35); transform: translateY(-2px); }
        .ao-platform {
          font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 700; color: #f1f5f9; text-transform: capitalize;
        }
        .ao-badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; border: 1px solid; }
        .ao-btn {
          width: 100%; padding: 11px; border-radius: 12px; border: none;
          font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600;
          cursor: pointer; margin-top: 14px; transition: all 0.2s ease;
          display: flex; align-items: center; justify-content: center; gap: 6px;
        }
        .ao-btn:disabled { cursor: not-allowed; opacity: 0.55; }
        .ao-btn-join { background: linear-gradient(135deg, #7c3aed, #4f46e5); color: #fff; }
        .ao-btn-chat { background: rgba(5,150,105,0.2); color: #34d399; border: 1px solid rgba(52,211,153,0.28) !important; }
        .ao-btn-disabled { background: rgba(255,255,255,0.04); color: #64748b; border: 1px solid rgba(255,255,255,0.06) !important; }
        .ao-toast {
          position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
          z-index: 9999; padding: 12px 22px; border-radius: 12px;
          font-size: 13px; font-weight: 500; color: #fff; box-shadow: 0 8px 32px rgba(0,0,0,0.5);
        }
      `}</style>

      <div className="ao-grid" />
      <div className="ao-orb" />

      {toast && (
        <div
          className="ao-toast"
          style={{
            background:
              toast.type === "success"
                ? "linear-gradient(135deg,#059669,#047857)"
                : toast.type === "error"
                ? "linear-gradient(135deg,#dc2626,#b91c1c)"
                : "linear-gradient(135deg,#7c3aed,#4f46e5)",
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
      />

      <div className="ao-container">
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, gap: 12, flexWrap: "wrap" }}>
          <div>
            <div className="ao-title">Active Orders</div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
              {filteredOrders.length} order{filteredOrders.length === 1 ? "" : "s"} available
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              onClick={() => navigate("/create-order")}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "8px 13px", borderRadius: 11,
                border: "none", background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer",
              }}
            >
              <Plus size={14} /> New Order
            </button>
            <button
              onClick={() => navigate("/home")}
              style={{
                width: 36, height: 36, borderRadius: 11, border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.04)", color: "#94a3b8", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
              title="Home"
            >
              <HomeIcon size={16} />
            </button>
            <button
              onClick={() => setShowProfile(true)}
              style={{
                width: 36, height: 36, borderRadius: 11, border: "1px solid rgba(139,92,246,0.3)",
                background: "linear-gradient(135deg, #8b5cf6, #3b82f6)", color: "#fff",
                fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 12, cursor: "pointer",
              }}
              title="Profile"
            >
              {initials}
            </button>
            <NotificationBell />
          </div>
        </div>

        {/* Search + Filter Bar */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 22, alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1 1 240px", maxWidth: 340 }}>
            <Search size={15} color="#64748b" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search platform, hostel, or @user..."
              style={{
                width: "100%", boxSizing: "border-box", padding: "10px 12px 10px 36px",
                borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.04)", color: "#f1f5f9", fontSize: 13, outline: "none",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {filterChips.map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  onClick={() => setFilter(chip.id)}
                  style={{
                    padding: "8px 12px", borderRadius: 11, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    border: active ? "1px solid rgba(139,92,246,0.5)" : "1px solid rgba(255,255,255,0.07)",
                    background: active ? "rgba(139,92,246,0.22)" : "rgba(255,255,255,0.04)",
                    color: active ? "#ddd6fe" : "#94a3b8",
                  }}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Orders */}
        {loading ? (
          <div className="ao-orders-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="ao-card" style={{ opacity: 0.4 }}>
                <div style={{ height: 18, width: "45%", background: "rgba(255,255,255,0.08)", borderRadius: 6, marginBottom: 12 }} />
                <div style={{ height: 5, background: "rgba(255,255,255,0.06)", borderRadius: 4, margin: "12px 0" }} />
                <div style={{ height: 38, background: "rgba(255,255,255,0.04)", borderRadius: 12, marginTop: 14 }} />
              </div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "56px 24px", borderRadius: 24,
            background: "rgba(15,15,25,0.75)", border: "1px solid rgba(255,255,255,0.07)",
            maxWidth: 480, margin: "40px auto",
          }}>
            <div style={{ fontSize: 44, marginBottom: 12 }}>🛒</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, color: "#f1f5f9" }}>
              {orders.length === 0 ? "No Active Orders Yet" : "No Matching Orders"}
            </div>
            <div style={{ fontSize: 13, color: "#64748b", marginTop: 6, marginBottom: 20 }}>
              {orders.length === 0
                ? "Be the first in your hostel to start a group cart and save on delivery!"
                : "Try clearing your search or switching platform filters."}
            </div>
            <button
              onClick={() => (orders.length === 0 ? navigate("/create-order") : (setSearch(""), setFilter("all")))}
              style={{
                padding: "11px 20px", borderRadius: 12, border: "none", cursor: "pointer",
                background: "linear-gradient(135deg, #7c3aed, #4f46e5)", color: "#fff",
                fontWeight: 600, fontSize: 13,
              }}
            >
              {orders.length === 0 ? "+ Create First Order" : "Reset Filters"}
            </button>
          </div>
        ) : (
          <div className="ao-orders-grid">
            {filteredOrders.map((order) => {
              const admin = isAdmin(order);
              const participant = isParticipant(order);
              const requested = requestedIds.includes(order._id);
              const isClosed = order.status === "closed";
              const chatReady = order.isChatEnabled === true;

              let label, btnClass, disabled, action;
              if (isClosed) {
                label = "Closed";
                btnClass = "ao-btn ao-btn-disabled";
                disabled = true;
              } else if (admin && chatReady) {
                label = "Open Chat";
                btnClass = "ao-btn ao-btn-chat";
                disabled = false;
                action = () => navigate(`/chat/${order._id}`);
              } else if (admin) {
                label = "👑 Waiting for members...";
                btnClass = "ao-btn ao-btn-disabled";
                disabled = true;
              } else if (participant) {
                label = "Open Chat";
                btnClass = "ao-btn ao-btn-chat";
                disabled = false;
                action = () => navigate(`/chat/${order._id}`);
              } else if (requested) {
                label = "⏳ Pending Approval...";
                btnClass = "ao-btn ao-btn-disabled";
                disabled = true;
              } else {
                label = "Join Order";
                btnClass = "ao-btn ao-btn-join";
                disabled = false;
                action = () => handleJoin(order._id);
              }

              const sc = statusColor(order.status);
              const progress = Math.min(100, ((order.currentAmount || 0) / (order.targetAmount || 1)) * 100);

              return (
                <div key={order._id} className="ao-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <div>
                      <div className="ao-platform">
                        {platformEmoji[order.platform?.toLowerCase()] || "🛒"} {order.platform}
                      </div>
                      <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>Hostel {order.hostel}</div>
                    </div>
                    <span className="ao-badge" style={{ background: sc.bg, color: sc.color, borderColor: sc.border }}>
                      {order.status}
                    </span>
                  </div>

                  <div style={{ height: 5, background: "rgba(255,255,255,0.06)", borderRadius: 4, margin: "12px 0 8px", overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${progress}%`,
                        background: "linear-gradient(90deg, #8b5cf6, #34d399)",
                        borderRadius: 4,
                        transition: "width 0.4s ease",
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginTop: 4 }}>
                    <span style={{ color: "#34d399", fontWeight: 600 }}>
                      Need ₹{Math.max(0, (order.targetAmount || 0) - (order.currentAmount || 0))} more
                    </span>
                    <span style={{ color: "#64748b" }}>Target ₹{order.targetAmount}</span>
                  </div>

                  <div style={{ display: "flex", gap: 14, marginTop: 12, flexWrap: "wrap", fontSize: 12, color: "#64748b" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Users size={13} /> {order.participants?.length || 0} joined
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: getTimeLeft(order.expiresAt) === "Expired" ? "#ef4444" : "#64748b" }}>
                      <Clock size={13} /> {getTimeLeft(order.expiresAt)}
                    </span>
                    {order.admin?.userName && <span>by @{order.admin.userName}</span>}
                  </div>

                  <button onClick={action} disabled={disabled} className={btnClass}>
                    {btnClass.includes("ao-btn-chat") && <MessageCircle size={15} />}
                    <span>{label}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default ActiveOrders;
