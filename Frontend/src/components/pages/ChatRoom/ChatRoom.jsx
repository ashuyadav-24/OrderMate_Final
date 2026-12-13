import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { socket, ensureSocketConnected } from "../../../socket";
import { API } from "../../../api/api";
import NotificationBell from "../NotificationBell/NotificationBell.jsx";
import { CHAT_THEMES, getThemeById } from "./chatThemes.js";
import { Palette, Check, X } from "lucide-react";

function ChatRoom() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const [order, setOrder] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [themeId, setThemeId] = useState(
    () => localStorage.getItem(`ordermate_chat_theme_${orderId}`) || localStorage.getItem("ordermate_chat_theme") || "whatsapp-doodle"
  );

  const activeTheme = getThemeById(themeId);

  const selectTheme = (id) => {
    setThemeId(id);
    localStorage.setItem(`ordermate_chat_theme_${orderId}`, id);
    localStorage.setItem("ordermate_chat_theme", id);
  };

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  const backendOrigin = (API.defaults.baseURL || "").replace(/\/api\/?$/, "");

  const resolveFileUrl = (fileUrl = "") => {
    if (!fileUrl) return "";
    if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) return fileUrl;
    return `${backendOrigin}${fileUrl}`;
  };

  const formatFileSize = (bytes = 0) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const mapMessage = (m) => ({
    _id: m._id,
    text: m.text || "",
    type: m.type || "text",
    fileUrl: m.fileUrl || "",
    fileName: m.fileName || "",
    fileType: m.fileType || "",
    fileSize: m.fileSize || 0,
    senderId: m.sender?._id || m.senderId,
    userName: m.sender?.userName || m.userName || m.sender?.name || "User",
    createdAt: m.createdAt,
  });

  const appendUniqueMessage = (incoming) => {
    const mapped = mapMessage(incoming);
    setMessages((prev) => {
      if (mapped._id && prev.some((m) => String(m._id) === String(mapped._id))) {
        return prev;
      }
      return [...prev, mapped];
    });
  };

  const getUser = () => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw || raw === "undefined" || raw === "null") return {};
      const parsed = JSON.parse(raw);
      return parsed._id ? parsed : parsed.user || parsed;
    } catch {
      return {};
    }
  };

  const user = getUser();

  const currentUserName = String(
    user?.userName || user?.username || user?.name || ""
  ).toLowerCase();

  const fetchOrder = async () => {
    try {
      const res = await API.get(`/orders/${orderId}`);
      const ord = res.data;
      const isOrderAdmin = String(ord?.admin?._id || ord?.admin) === String(user._id);
      const isOrderMember = ord?.participants?.some(
        (p) => String(p.userId?._id || p.userId) === String(user._id)
      );

      if (!ord || ord.status === "closed" || ord.isChatEnabled === false || (!isOrderAdmin && !isOrderMember)) {
        setMessages([]);
        setOrder(null);
        navigate("/active-orders", { replace: true });
        return;
      }

      setOrder(ord);
      setCheckingAccess(false);
    } catch (err) {
      console.log(err);
      setMessages([]);
      navigate("/active-orders", { replace: true });
    }
  };

  const loadMessages = async () => {
    try {
      const res = await API.get(`/chat/${orderId}`);
      setMessages(res.data.map(mapMessage));
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 404) {
        setMessages([]);
        navigate("/active-orders", { replace: true });
        return;
      }
      console.log(err);
    }
  };

  useEffect(() => {
    ensureSocketConnected();
    fetchOrder();
    loadMessages();

    const joinAndSync = () => {
      socket.emit("joinOrderRoom", orderId);
      loadMessages();
    };

    if (socket.connected) {
      socket.emit("joinOrderRoom", orderId);
    }

    const handleNewMessage = (data) => {
      appendUniqueMessage(data);
    };

    const handleMemberLeft = ({ userName, name }) => {
      setMessages((prev) => [
        ...prev,
        { _id: `sys-${Date.now()}`, system: true, text: `@${userName || name} left the chat` },
      ]);
      fetchOrder();
    };

    const handleRefreshOrder = () => fetchOrder();
    const handleChatEnded = () => {
      setMessages([]);
      setOrder(null);
      navigate("/active-orders", { replace: true });
    };

    socket.on("connect", joinAndSync);
    socket.on("newMessage", handleNewMessage);
    socket.on("memberLeft", handleMemberLeft);
    socket.on("requestAccepted", handleRefreshOrder);
    socket.on("memberJoined", handleRefreshOrder);
    socket.on("chatEnded", handleChatEnded);

    if (checkingAccess) {
    return (
      <div style={{ height: '100vh', background: '#080810', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
        Verifying chat access...
      </div>
    );
  }

  return () => {
      socket.emit("leaveOrderRoom", orderId);
      socket.off("connect", joinAndSync);
      socket.off("newMessage", handleNewMessage);
      socket.off("memberLeft", handleMemberLeft);
      socket.off("requestAccepted", handleRefreshOrder);
      socket.off("memberJoined", handleRefreshOrder);
      socket.off("chatEnded", handleChatEnded);
    };
  }, [orderId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (checkingAccess) {
    return (
      <div style={{ height: '100vh', background: '#080810', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
        Verifying chat access...
      </div>
    );
  }

  return () => {
      if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    };
  }, [filePreviewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert("File size must be 10 MB or smaller.");
      e.target.value = "";
      return;
    }
    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    setSelectedFile(file);
    setFilePreviewUrl(file.type.startsWith("image/") ? URL.createObjectURL(file) : "");
  };

  const clearSelectedFile = () => {
    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    setSelectedFile(null);
    setFilePreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const sendViaRest = async (textToSend, fileToSend) => {
    const formData = new FormData();
    if (textToSend) formData.append("text", textToSend);
    if (fileToSend) formData.append("file", fileToSend);
    const res = await API.post(`/chat/${orderId}/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    appendUniqueMessage(res.data);
  };

  const sendMessage = async () => {
    if (isSending) return;
    const trimmed = msg.trim();
    if (!trimmed && !selectedFile) return;

    if (selectedFile) {
      setIsSending(true);
      try {
        await sendViaRest(trimmed, selectedFile);
        setMsg("");
        clearSelectedFile();
      } catch (err) {
        console.error("File upload failed:", err);
        alert("Failed to send file. Please try again.");
      } finally {
        setIsSending(false);
      }
      return;
    }

    ensureSocketConnected();
    setMsg("");

    if (!socket.connected) {
      try {
        await sendViaRest(trimmed, null);
      } catch (err) {
        console.error("Message send failed:", err);
        setMsg(trimmed);
      }
      return;
    }

    let settled = false;
    const fallbackTimer = setTimeout(async () => {
      if (settled) return;
      settled = true;
      try {
        await sendViaRest(trimmed, null);
      } catch (err) {
        console.error("Fallback send failed:", err);
      }
    }, 2500);

    socket.emit("sendMessage", { orderId, text: trimmed }, async (ack) => {
      if (settled) return;
      settled = true;
      clearTimeout(fallbackTimer);
      if (ack?.ok && ack?.message) {
        appendUniqueMessage(ack.message);
      } else {
        try {
          await sendViaRest(trimmed, null);
        } catch (err) {
          console.error("Retry send failed:", err);
          setMsg(trimmed);
        }
      }
    });
  };

  const leaveChat = async () => {
    try {
      await API.post(`/orders/leave/${orderId}`);
      setMessages([]);
      setOrder(null);
      navigate("/active-orders", { replace: true });
    } catch (err) {
      console.log(err);
    }
  };

  const isAdmin =
    String(order?.admin?._id || order?.admin) === String(user._id);

  const platformEmoji = {
    instamart: "🛒", blinkit: "💛", zepto: "⚡",
    amazon: "📦", flipkart: "🛍️",
  };

  const platformInitial = order?.platform?.charAt(0)?.toUpperCase() || "O";
  const emoji = platformEmoji[order?.platform?.toLowerCase()] || "🛒";

  // Generate a consistent subtle color per username for avatars
  const getUserColor = (name = "") => {
    const colors = [
      "#7c3aed", "#2563eb", "#059669", "#d97706",
      "#db2777", "#0891b2", "#65a30d", "#9333ea"
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  if (checkingAccess) {
    return (
      <div style={{ height: '100vh', background: '#080810', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
        Verifying chat access...
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', background: '#080810', display: 'flex', flexDirection: 'column', fontFamily: "'DM Sans', sans-serif", overflow: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        /* scrollbar */
        .cr-messages::-webkit-scrollbar { width: 4px; }
        .cr-messages::-webkit-scrollbar-track { background: transparent; }
        .cr-messages::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.2); border-radius: 4px; }
        .cr-messages::-webkit-scrollbar-thumb:hover { background: rgba(139,92,246,0.4); }

        .cr-grid {
          position: fixed; inset: 0;
          background-image:
            linear-gradient(rgba(139,92,246,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139,92,246,0.03) 1px, transparent 1px);
          background-size: 48px 48px; pointer-events: none; z-index: 0;
        }

        /* Header */
        .cr-header {
          position: sticky; top: 0; z-index: 50;
          background: rgba(8,8,16,0.92);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          padding: 12px 16px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .cr-header::after {
          content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(139,92,246,0.3), transparent);
        }

        .cr-back-btn {
          width: 36px; height: 36px; border-radius: 10px; border: none; cursor: pointer;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: #94a3b8; font-size: 16px;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s ease;
        }
        .cr-back-btn:hover { background: rgba(255,255,255,0.08); color: #e2e8f0; }

        .cr-avatar {
          width: 38px; height: 38px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-size: 18px; flex-shrink: 0;
          background: rgba(124,58,237,0.2);
          border: 1px solid rgba(139,92,246,0.3);
        }
        .cr-room-name {
          font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700;
          color: #f1f5f9; text-transform: capitalize; letter-spacing: -0.2px;
        }
        .cr-room-meta { font-size: 11px; color: #4b5563; margin-top: 1px; }

        .cr-leave-btn {
          padding: 7px 14px; border-radius: 10px; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 600;
          transition: all 0.2s ease;
        }
        .cr-leave-admin {
          background: rgba(220,38,38,0.15); color: #f87171;
          border: 1px solid rgba(248,113,113,0.2);
        }
        .cr-leave-admin:hover { background: rgba(220,38,38,0.25); }
        .cr-leave-member {
          background: rgba(255,255,255,0.05); color: #64748b;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .cr-leave-member:hover { background: rgba(255,255,255,0.09); color: #94a3b8; }

        /* Messages area */
        .cr-messages {
          flex: 1; overflow-y: auto; padding: 20px 16px;
          display: flex; flex-direction: column; gap: 10px;
          position: relative; z-index: 1;
        }

        /* System message */
        .cr-system {
          display: flex; justify-content: center; margin: 4px 0;
        }
        .cr-system-pill {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          color: #374151; font-size: 11px; padding: 4px 12px;
          border-radius: 20px; font-style: italic;
        }

        /* Message bubble */
        .cr-bubble-row { display: flex; }
        .cr-bubble-row.mine { justify-content: flex-end; }
        .cr-bubble-row.theirs { justify-content: flex-start; }

        .cr-msg-wrap { max-width: 72%; display: flex; flex-direction: column; }
        .cr-msg-wrap.mine { align-items: flex-end; }
        .cr-msg-wrap.theirs { align-items: flex-start; }

        .cr-sender-row { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; }
        .cr-mini-avatar {
          width: 20px; height: 20px; border-radius: 6px;
          display: flex; align-items: center; justify-content: center;
          font-size: 9px; font-weight: 700; color: #fff; flex-shrink: 0;
        }
        .cr-sender-name { font-size: 11px; color: #4b5563; }

        .cr-bubble {
          padding: 10px 14px; border-radius: 16px;
          font-size: 14px; line-height: 1.5; word-break: break-word;
          max-width: 100%;
        }
        .cr-bubble.mine {
          background: linear-gradient(135deg, #7c3aed, #4f46e5);
          color: #fff;
          border-bottom-right-radius: 4px;
        }
        .cr-bubble.theirs {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.08);
          color: #e2e8f0;
          border-bottom-left-radius: 4px;
        }

        .cr-empty {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; flex: 1; gap: 10px;
          color: #94a3b8;
        }
        .cr-empty-icon { font-size: 40px; opacity: 0.5; }
        .cr-empty-text { font-size: 13px; }

        /* Input bar */
        .cr-input-bar {
          padding: 12px 16px;
          background: rgba(8,8,16,0.95);
          border-top: 1px solid rgba(255,255,255,0.06);
          display: flex; align-items: center; gap: 10px;
          position: relative; z-index: 50;
        }
        .cr-input-bar::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(139,92,246,0.25), transparent);
        }

        .cr-text-input {
          flex: 1; background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px; padding: 12px 16px;
          color: #e2e8f0; font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          outline: none; transition: all 0.2s ease;
          resize: none;
        }
        .cr-text-input::placeholder { color: '#1f2937'; }
        .cr-text-input:focus {
          border-color: rgba(139,92,246,0.5);
          background: rgba(139,92,246,0.06);
          box-shadow: 0 0 0 3px rgba(139,92,246,0.08);
        }

        .cr-send-btn {
          width: 46px; height: 46px; border-radius: 14px; border: none; cursor: pointer;
          background: linear-gradient(135deg, #7c3aed, #4f46e5);
          color: #fff; font-size: 18px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s ease; position: relative; overflow: hidden;
        }
        .cr-send-btn::before {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(135deg, #8b5cf6, #6366f1);
          opacity: 0; transition: opacity 0.2s;
        }
        .cr-send-btn:hover::before { opacity: 1; }
        .cr-send-btn:active { transform: scale(0.94); }
        .cr-send-btn span { position: relative; z-index: 1; }
        .cr-send-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .cr-attach-btn {
          width: 44px; height: 46px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.05); color: #94a3b8; font-size: 18px;
          cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
          transition: all 0.2s ease;
        }
        .cr-attach-btn:hover { background: rgba(255,255,255,0.1); color: #e2e8f0; }

        .cr-file-preview {
          padding: 8px 16px; background: rgba(15,15,28,0.95);
          border-top: 1px solid rgba(255,255,255,0.06);
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          position: relative; z-index: 50;
        }
        .cr-file-preview-info { display: flex; align-items: center; gap: 10px; min-width: 0; }
        .cr-file-thumb { width: 40px; height: 40px; object-fit: cover; border-radius: 8px; }
        .cr-file-name { color: #e2e8f0; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 220px; }
        .cr-file-size { color: #64748b; font-size: 11px; }
        .cr-file-clear {
          background: rgba(255,255,255,0.08); border: none; color: #94a3b8;
          width: 26px; height: 26px; border-radius: 8px; cursor: pointer; font-size: 12px;
        }
        .cr-msg-image {
          max-width: 240px; max-height: 240px; border-radius: 10px;
          display: block; object-fit: cover; cursor: pointer;
        }
        .cr-msg-file {
          display: flex; align-items: center; gap: 10px; padding: 8px 10px;
          border-radius: 10px; background: rgba(0,0,0,0.22);
          color: inherit; text-decoration: none;
        }
        .cr-msg-file:hover { background: rgba(0,0,0,0.34); }
      `}</style>

      <div className="cr-grid" />

      {/* Header */}
      <div className="cr-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => navigate("/active-orders")} className="cr-back-btn">←</button>
          <div className="cr-avatar">{emoji}</div>
          <div>
            <div className="cr-room-name">{order?.platform || "Order Room"}</div>
            <div className="cr-room-meta">
              {order?.participants?.length || 0} members · Hostel {order?.hostel}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={() => setShowThemePicker(true)}
            className="cr-back-btn"
            title="Change chat background"
            style={{ color: '#c4b5fd' }}
          >
            <Palette size={17} />
          </button>
          <NotificationBell />
          <button
            onClick={leaveChat}
            className={`cr-leave-btn ${isAdmin ? 'cr-leave-admin' : 'cr-leave-member'}`}
          >
            {isAdmin ? "⚡ End" : "Leave"}
          </button>
        </div>
      </div>

      {/* Chat Theme Picker Modal */}
      {showThemePicker && (
        <div
          onClick={() => setShowThemePicker(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(6px)', zIndex: 200,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%', maxWidth: 400, background: 'rgba(14,14,24,0.98)',
              border: '1px solid rgba(139,92,246,0.3)', borderRadius: 22, padding: 20,
              boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: '#f8fafc' }}>
                  Chat Theme & Wallpaper
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                  Pick a vibe for this chatroom
                </div>
              </div>
              <button
                onClick={() => setShowThemePicker(false)}
                style={{
                  width: 30, height: 30, borderRadius: 9, border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.04)', color: '#94a3b8',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }}
              >
                <X size={15} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {CHAT_THEMES.map((t) => {
                const isSelected = t.id === activeTheme.id;
                if (checkingAccess) {
    return (
      <div style={{ height: '100vh', background: '#080810', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
        Verifying chat access...
      </div>
    );
  }

  return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => selectTheme(t.id)}
                    style={{
                      padding: 10, borderRadius: 14, cursor: 'pointer', textAlign: 'left',
                      background: isSelected ? 'rgba(139,92,246,0.18)' : 'rgba(255,255,255,0.03)',
                      border: isSelected ? '1.5px solid #a78bfa' : '1px solid rgba(255,255,255,0.08)',
                      display: 'flex', alignItems: 'center', gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 34, height: 34, borderRadius: 10, background: t.preview,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 15, flexShrink: 0, position: 'relative',
                      }}
                    >
                      {t.emoji}
                      {isSelected && (
                        <span style={{
                          position: 'absolute', bottom: -4, right: -4, width: 16, height: 16,
                          borderRadius: '50%', background: '#8b5cf6', color: '#fff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <Check size={10} />
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0' }}>{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div
        className="cr-messages"
        style={{
          backgroundColor: activeTheme.bgColor,
          backgroundImage: activeTheme.bgImage,
          backgroundSize: activeTheme.bgSize,
          transition: 'background-color 0.3s ease',
        }}
      >
        {messages.length === 0 && (
          <div className="cr-empty">
            <div className="cr-empty-icon">💬</div>
            <div className="cr-empty-text">No messages yet — say hello!</div>
          </div>
        )}

        {messages.map((m, i) => {
          if (m.system) {
            if (checkingAccess) {
    return (
      <div style={{ height: '100vh', background: '#080810', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
        Verifying chat access...
      </div>
    );
  }

  return (
              <div key={m._id || i} className="cr-system">
                <span className="cr-system-pill">{m.text}</span>
              </div>
            );
          }

          const messageUserName = String(m.userName || "").toLowerCase();
          const isMine = currentUserName && messageUserName && currentUserName === messageUserName;
          const avatarColor = getUserColor(m.userName || "");

          if (checkingAccess) {
    return (
      <div style={{ height: '100vh', background: '#080810', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
        Verifying chat access...
      </div>
    );
  }

  return (
            <div key={m._id || i} className={`cr-bubble-row ${isMine ? 'mine' : 'theirs'}`}>
              <div className={`cr-msg-wrap ${isMine ? 'mine' : 'theirs'}`}>
                {!isMine && (
                  <div className="cr-sender-row">
                    <div
                      className="cr-mini-avatar"
                      style={{ background: avatarColor }}
                    >
                      {(m.userName || "U").charAt(0).toUpperCase()}
                    </div>
                    <span className="cr-sender-name">@{m.userName}</span>
                  </div>
                )}
                <div
                  className={`cr-bubble ${isMine ? 'mine' : 'theirs'}`}
                  style={isMine ? { background: activeTheme.bubbleMine } : undefined}
                >
                  {m.type === "image" && m.fileUrl && (
                    <a href={resolveFileUrl(m.fileUrl)} target="_blank" rel="noopener noreferrer">
                      <img
                        src={resolveFileUrl(m.fileUrl)}
                        alt={m.fileName || "Shared image"}
                        className="cr-msg-image"
                      />
                    </a>
                  )}
                  {m.type === "file" && m.fileUrl && (
                    <a
                      href={resolveFileUrl(m.fileUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={m.fileName || true}
                      className="cr-msg-file"
                    >
                      <span style={{ fontSize: 20 }}>📄</span>
                      <div style={{ minWidth: 0 }}>
                        <div className="cr-file-name">{m.fileName || "Attachment"}</div>
                        <div className="cr-file-size" style={{ color: isMine ? "rgba(255,255,255,0.75)" : "#94a3b8" }}>
                          {formatFileSize(m.fileSize)} · Download
                        </div>
                      </div>
                    </a>
                  )}
                  {m.text && (
                    <div style={{ marginTop: m.fileUrl ? 6 : 0 }}>{m.text}</div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      {/* Selected file preview */}
      {selectedFile && (
        <div className="cr-file-preview">
          <div className="cr-file-preview-info">
            {filePreviewUrl ? (
              <img src={filePreviewUrl} alt="Preview" className="cr-file-thumb" />
            ) : (
              <span style={{ fontSize: 22 }}>📄</span>
            )}
            <div style={{ minWidth: 0 }}>
              <div className="cr-file-name">{selectedFile.name}</div>
              <div className="cr-file-size">{formatFileSize(selectedFile.size)}</div>
            </div>
          </div>
          <button onClick={clearSelectedFile} className="cr-file-clear" title="Remove file">✕</button>
        </div>
      )}

      {/* Input */}
      <div className="cr-input-bar">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.doc,.docx,.txt,.zip,.csv,.xlsx"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="cr-attach-btn"
          title="Attach image or file"
        >
          📎
        </button>
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder={selectedFile ? "Add a caption (optional)..." : "Type a message..."}
          className="cr-text-input"
        />
        <button onClick={sendMessage} disabled={isSending} className="cr-send-btn">
          <span>{isSending ? "…" : "↑"}</span>
        </button>
      </div>
    </div>
  );
}

export default ChatRoom;