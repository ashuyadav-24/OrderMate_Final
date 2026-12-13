import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { API } from "../../../api/api.js";
import { socket, ensureSocketConnected } from "../../../socket";
import {
  Bell,
  Power,
  Plus,
  Compass,
  Sparkles,
  Home as HomeIcon,
  MessageCircle,
  Users,
  Clock,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { usePushNotifications } from "../../../hooks/usePushNotifications";
import { useTabNotifications } from "../../../hooks/useTabNotifications";
import ProfileModal from "../../ProfileModal.jsx";

function Home() {
  const navigate = useNavigate();
  usePushNotifications();
  const { notify } = useTabNotifications();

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
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const bellRef = useRef(null);

  const showToast = (msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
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
    }, 4000);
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
      showToast(`📩 ${data.name} (@${data.userName}) wants to join!`, "info");
      notify("New join request!");
      fetchRequests();
    };
    socket.on("newRequest", handleNewRequest);
    return () => socket.off("newRequest", handleNewRequest);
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
      <div style={{ minHeight: "100vh", background: "#080810", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#64748b", fontSize: 14 }}>Loading OrderMate...</p>
      </div>
    );
  }

  const initials = (user.name || user.userName || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  const liveOrders = orders.filter((o) => o.status !== "closed");
  const myChats = liveOrders.filter((o) => {
    const isAdmin = String(o.admin?._id || o.admin) === String(user._id);
    const isMember = o.participants?.some((p) => String(p.userId?._id || p.userId) === String(user._id));
    return (isAdmin && o.isChatEnabled) || isMember;
  });

  const quickPlatforms = [
    { id: "instamart", name: "Instamart", emoji: "🛒", color: "rgba(249, 115, 22, 0.16)", border: "rgba(249, 115, 22, 0.35)" },
    { id: "blinkit", name: "Blinkit", emoji: "💛", color: "rgba(234, 179, 8, 0.16)", border: "rgba(234, 179, 8, 0.35)" },
    { id: "zepto", name: "Zepto", emoji: "⚡", color: "rgba(168, 85, 247, 0.18)", border: "rgba(168, 85, 247, 0.4)" },
    { id: "amazon", name: "Amazon", emoji: "📦", color: "rgba(59, 130, 246, 0.16)", border: "rgba(59, 130, 246, 0.35)" },
    { id: "flipkart", name: "Flipkart", emoji: "🛍️", color: "rgba(14, 165, 233, 0.16)", border: "rgba(14, 165, 233, 0.35)" },
  ];

  const platformEmoji = {
    instamart: "🛒",
    blinkit: "💛",
    zepto: "⚡",
    amazon: "📦",
    flipkart: "🛍️",
    bigbasket: "🧺",
    jiomart: "🔵",
  };

  const getTimeLeft = (expiresAt) => {
    const diff = new Date(expiresAt) - Date.now();
    if (diff <= 0) return "Expired";
    const min = Math.floor(diff / 60000);
    return `${min}m left`;
  };

  return (
    <div style={{ minHeight: "100vh", background: "#07070e", padding: "24px 20px 40px", position: "relative", fontFamily: "'DM Sans', sans-serif", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600;700&display=swap');

        .hm-grid {
          position: fixed; inset: 0;
          background-image:
            linear-gradient(rgba(139,92,246,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139,92,246,0.035) 1px, transparent 1px);
          background-size: 48px 48px; pointer-events: none;
        }
        .hm-orb1 {
          position: fixed; top: -120px; right: -80px; width: 420px; height: 420px;
          background: radial-gradient(circle, rgba(124,58,237,0.22) 0%, transparent 70%);
          pointer-events: none;
        }
        .hm-orb2 {
          position: fixed; bottom: -140px; left: -100px; width: 380px; height: 380px;
          background: radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%);
          pointer-events: none;
        }
        .hm-container {
          max-width: 1040px; margin: 0 auto; position: relative; z-index: 5;
        }
        .hm-brand {
          font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px;
          background: linear-gradient(135deg, #c4b5fd, #60a5fa);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          display: flex; align-items: center; gap: 8px;
        }
        .hm-icon-btn {
          padding: 10px; border-radius: 12px; cursor: pointer;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;
        }
        .hm-icon-btn:hover { background: rgba(255,255,255,0.09); border-color: rgba(139,92,246,0.35); }
        .hm-profile-pill {
          display: flex; align-items: center; gap: 9px; padding: 5px 12px 5px 6px;
          border-radius: 14px; background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.09); cursor: pointer; transition: all 0.2s ease;
        }
        .hm-profile-pill:hover { background: rgba(139,92,246,0.12); border-color: rgba(139,92,246,0.38); }
        .hm-avatar-circle {
          width: 30px; height: 30px; border-radius: 10px;
          background: linear-gradient(135deg, #8b5cf6, #3b82f6);
          color: #fff; font-family: 'Syne', sans-serif; font-weight: 800; font-size: 12px;
          display: flex; align-items: center; justify-content: center;
        }
        .hm-hero {
          background: linear-gradient(135deg, rgba(124,58,237,0.16), rgba(37,99,235,0.10), rgba(16,185,129,0.06));
          border: 1px solid rgba(139,92,246,0.24);
          border-radius: 24px; padding: 28px; margin-bottom: 22px;
          position: relative; overflow: hidden;
        }
        .hm-hero-grid {
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 20px;
        }
        .hm-stats-row {
          display: flex; gap: 12px; flex-wrap: wrap;
        }
        .hm-stat-box {
          background: rgba(8,8,16,0.65); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px; padding: 12px 18px; min-width: 112px;
          backdrop-filter: blur(12px);
        }
        .hm-stat-val {
          font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; color: #f8fafc;
        }
        .hm-stat-lbl { font-size: 11px; color: #94a3b8; margin-top: 2px; }

        .hm-platforms {
          display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 24px;
        }
        .hm-plat-chip {
          display: flex; align-items: center; gap: 8px; padding: 10px 15px;
          border-radius: 14px; font-size: 13px; font-weight: 600; color: #f1f5f9;
          cursor: pointer; transition: transform 0.18s ease, filter 0.18s ease;
        }
        .hm-plat-chip:hover { transform: translateY(-2px); filter: brightness(1.15); }

        .hm-actions-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 26px;
        }
        .hm-card {
          background: rgba(15,15,25,0.82); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 22px; padding: 24px; cursor: pointer;
          transition: all 0.25s ease; position: relative; overflow: hidden;
        }
        .hm-card:hover { border-color: rgba(139,92,246,0.45); transform: translateY(-3px); box-shadow: 0 18px 40px rgba(0,0,0,0.4); }
        .hm-card-icon-wrap {
          width: 48px; height: 48px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center; margin-bottom: 14px;
        }
        .hm-card-title { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 700; color: #f8fafc; margin-bottom: 6px; }
        .hm-card-sub { font-size: 13px; color: #94a3b8; line-height: 1.5; }

        .hm-section-head {
          display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;
        }
        .hm-section-title {
          font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 700; color: #f1f5f9;
          display: flex; align-items: center; gap: 8px;
        }
        .hm-mini-orders {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px;
        }
        .hm-mini-card {
          background: rgba(14,14,24,0.85); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 18px; padding: 18px; transition: border-color 0.2s;
        }
        .hm-mini-card:hover { border-color: rgba(139,92,246,0.3); }

        .hm-badge {
          position: absolute; top: -2px; right: -2px; width: 17px; height: 17px;
          border-radius: 50%; background: #ef4444; color: #fff;
          font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center;
        }
        .hm-dropdown {
          position: absolute; right: 0; top: calc(100% + 10px); width: 300px;
          background: rgba(12,12,22,0.98); border: 1px solid rgba(139,92,246,0.25);
          backdrop-filter: blur(20px); border-radius: 18px; padding: 16px; z-index: 100;
          box-shadow: 0 24px 48px rgba(0,0,0,0.6);
        }
        .hm-req-item { padding-bottom: 12px; margin-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.06); }
        .hm-req-item:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
        .hm-accept-btn, .hm-decline-btn {
          flex: 1; padding: 8px; border-radius: 10px; border: none; font-size: 12px; font-weight: 600; cursor: pointer;
        }
        .hm-accept-btn { background: rgba(5,150,105,0.2); color: #34d399; border: 1px solid rgba(52,211,153,0.28); }
        .hm-decline-btn { background: rgba(220,38,38,0.16); color: #f87171; border: 1px solid rgba(248,113,113,0.25); }

        .hm-modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.72); backdrop-filter: blur(4px);
          z-index: 999; display: flex; align-items: center; justify-content: center; padding: 24px;
        }
        .hm-modal {
          background: rgba(12,12,20,0.98); border: 1px solid rgba(239,68,68,0.25);
          border-radius: 22px; padding: 28px; width: 100%; max-width: 340px;
        }
        .hm-toast {
          position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
          z-index: 9999; padding: 12px 22px; border-radius: 12px;
          font-size: 13px; font-weight: 500; color: #fff; box-shadow: 0 8px 32px rgba(0,0,0,0.5);
        }
      `}</style>

      <div className="hm-grid" />
      <div className="hm-orb1" />
      <div className="hm-orb2" />

      {toast && (
        <div
          className="hm-toast"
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

      {showLogoutConfirm && (
        <div className="hm-modal-overlay">
          <div className="hm-modal">
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ padding: 8, background: "rgba(239,68,68,0.15)", borderRadius: 10, display: "flex" }}>
                <Power size={18} color="#ef4444" />
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>Log out?</div>
            </div>
            <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 22, lineHeight: 1.5 }}>
              You'll need to verify your email again to log back in.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => setShowLogoutConfirm(false)}
                style={{
                  flex: 1, padding: 11, borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.04)", color: "#94a3b8", fontWeight: 600, cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                style={{
                  flex: 1, padding: 11, borderRadius: 12, border: "none",
                  background: "linear-gradient(135deg, #dc2626, #b91c1c)", color: "#fff", fontWeight: 600, cursor: "pointer",
                }}
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="hm-container">
        {/* Top Navbar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="hm-brand">⚡ OrderMate</div>
            {user.hostelName && (
              <span
                onClick={() => setShowProfile(true)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px",
                  borderRadius: 20, background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.28)",
                  color: "#34d399", fontSize: 11, fontWeight: 600, cursor: "pointer",
                }}
              >
                <HomeIcon size={11} /> {user.hostelName}
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* Profile Avatar Button */}
            <button onClick={() => setShowProfile(true)} className="hm-profile-pill" title="View & Edit Profile">
              <div className="hm-avatar-circle">{initials}</div>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>
                {user.name?.split(" ")[0] || "Profile"}
              </span>
            </button>

            {/* Bell */}
            <div ref={bellRef} style={{ position: "relative" }}>
              <button onClick={() => setShowBell(!showBell)} className="hm-icon-btn" style={{ position: "relative" }} title="Join Requests">
                <Bell size={19} color="#a78bfa" />
                {requests.length > 0 && <span className="hm-badge">{requests.length}</span>}
              </button>
              {showBell && (
                <div className="hm-dropdown">
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>
                    Join Requests
                  </div>
                  {requests.length === 0 ? (
                    <p style={{ fontSize: 13, color: "#64748b" }}>No new requests</p>
                  ) : (
                    requests.map((req) => (
                      <div key={req._id} className="hm-req-item">
                        <div style={{ fontSize: 13, color: "#cbd5e1" }}>
                          <strong style={{ color: "#f8fafc" }}>{req.userId?.name}</strong> wants to join{" "}
                          <span style={{ color: "#a78bfa", fontWeight: 600, textTransform: "capitalize" }}>{req.orderId?.platform}</span>
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                          <button onClick={() => handleAccept(req._id, req.orderId._id)} className="hm-accept-btn">✓ Accept</button>
                          <button onClick={() => handleDecline(req._id)} className="hm-decline-btn">✕ Decline</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Logout */}
            <button onClick={() => setShowLogoutConfirm(true)} className="hm-icon-btn" title="Log out">
              <Power size={19} color="#64748b" />
            </button>
          </div>
        </div>

        {/* Hero Welcome Banner */}
        <div className="hm-hero">
          <div className="hm-hero-grid">
            <div>
              <div style={{ fontSize: 12, color: "#c4b5fd", fontWeight: 600, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                <Sparkles size={13} /> {user.collegeName || "Campus Group Ordering"}
              </div>
              <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: "#f8fafc", margin: 0, letterSpacing: "-0.6px" }}>
                Hey, {user.name || "User"} 👋
              </h1>
              <p style={{ fontSize: 14, color: "#94a3b8", marginTop: 6, maxWidth: 460 }}>
                Pool carts with hostelmates, split delivery fees, and coordinate in real-time chat.
              </p>
            </div>

            <div className="hm-stats-row">
              <div className="hm-stat-box">
                <div className="hm-stat-val" style={{ color: "#34d399" }}>{liveOrders.length}</div>
                <div className="hm-stat-lbl">Live Orders</div>
              </div>
              <div className="hm-stat-box">
                <div className="hm-stat-val" style={{ color: "#60a5fa" }}>{myChats.length}</div>
                <div className="hm-stat-lbl">Active Chats</div>
              </div>
              <div className="hm-stat-box">
                <div className="hm-stat-val" style={{ color: "#c084fc" }}>{requests.length}</div>
                <div className="hm-stat-lbl">Requests</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Launch Platforms */}
        <div style={{ marginBottom: 10, fontSize: 12, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.8 }}>
          Quick Start Order
        </div>
        <div className="hm-platforms">
          {quickPlatforms.map((p) => (
            <button
              key={p.id}
              onClick={() => navigate("/create-order", { state: { platform: p.id } })}
              className="hm-plat-chip"
              style={{ background: p.color, border: `1px solid ${p.border}` }}
            >
              <span>{p.emoji}</span>
              <span>{p.name}</span>
            </button>
          ))}
        </div>

        {/* Primary Action Cards */}
        <div className="hm-actions-grid">
          <div onClick={() => navigate("/create-order")} className="hm-card">
            <div className="hm-card-icon-wrap" style={{ background: "rgba(124,58,237,0.2)", border: "1px solid rgba(139,92,246,0.35)" }}>
              <Plus size={22} color="#c4b5fd" />
            </div>
            <div className="hm-card-title">Create New Order</div>
            <div className="hm-card-sub">Start a group cart for Instamart, Zepto, Blinkit or Amazon and let hostelmates join.</div>
            <div style={{ marginTop: 16, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: "#a78bfa" }}>
              Start Pooling <ArrowRight size={14} />
            </div>
          </div>

          <div onClick={() => navigate("/active-orders")} className="hm-card">
            <div className="hm-card-icon-wrap" style={{ background: "rgba(16,185,129,0.16)", border: "1px solid rgba(16,185,129,0.35)" }}>
              <Compass size={22} color="#34d399" />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="hm-card-title">View Active Orders</div>
              {liveOrders.length > 0 && (
                <span style={{ padding: "2px 9px", borderRadius: 20, background: "rgba(16,185,129,0.2)", color: "#34d399", fontSize: 11, fontWeight: 700, marginBottom: 6 }}>
                  {liveOrders.length} live
                </span>
              )}
            </div>
            <div className="hm-card-sub">Browse open hostel carts, request to join, or jump straight into your active group chats.</div>
            <div style={{ marginTop: 16, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: "#34d399" }}>
              Explore Orders <ArrowRight size={14} />
            </div>
          </div>
        </div>

        {/* Live Orders Preview or How It Works */}
        {liveOrders.length > 0 ? (
          <div>
            <div className="hm-section-head">
              <div className="hm-section-title">
                <ShoppingBag size={17} color="#a78bfa" /> Happening Now
              </div>
              <button
                onClick={() => navigate("/active-orders")}
                style={{ background: "none", border: "none", color: "#a78bfa", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
              >
                See all →
              </button>
            </div>
            <div className="hm-mini-orders">
              {liveOrders.slice(0, 3).map((order) => {
                const isAdmin = String(order.admin?._id || order.admin) === String(user._id);
                const isMember = order.participants?.some((p) => String(p.userId?._id || p.userId) === String(user._id));
                const canChat = (isAdmin && order.isChatEnabled) || isMember;
                return (
                  <div key={order._id} className="hm-mini-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, textTransform: "capitalize" }}>
                        {platformEmoji[order.platform?.toLowerCase()] || "🛒"} {order.platform}
                      </span>
                      <span style={{ fontSize: 11, color: "#34d399", background: "rgba(16,185,129,0.14)", padding: "3px 8px", borderRadius: 20 }}>
                        {order.status}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 10 }}>
                      Hostel {order.hostel} · Target ₹{order.targetAmount}
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, color: "#64748b", marginBottom: 12 }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Users size={13} /> {order.participants?.length || 0} joined
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Clock size={13} /> {getTimeLeft(order.expiresAt)}
                      </span>
                    </div>
                    <button
                      onClick={() => navigate(canChat ? `/chat/${order._id}` : "/active-orders")}
                      style={{
                        width: "100%", padding: "9px 12px", borderRadius: 11, border: "none", cursor: "pointer",
                        background: canChat ? "rgba(16,185,129,0.2)" : "rgba(139,92,246,0.2)",
                        color: canChat ? "#34d399" : "#c4b5fd", fontWeight: 600, fontSize: 12,
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                      }}
                    >
                      <MessageCircle size={14} /> {canChat ? "Open Chat" : "View & Join"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div style={{ background: "rgba(15,15,25,0.65)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: 22 }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 700, color: "#e2e8f0", marginBottom: 14 }}>
              How OrderMate works
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
              {[
                { step: "1", title: "Start or Join", desc: "Pick a platform above or join an active hostel cart." },
                { step: "2", title: "Chat & Share", desc: "Coordinate items, screenshots, and bills in real-time chat." },
                { step: "3", title: "Split & Save", desc: "Hit minimum cart value together and skip delivery fees." },
              ].map((item) => (
                <div key={item.step} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 9, background: "rgba(139,92,246,0.18)",
                    border: "1px solid rgba(139,92,246,0.35)", color: "#c4b5fd",
                    display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 12, flexShrink: 0,
                  }}>
                    {item.step}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{item.title}</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
