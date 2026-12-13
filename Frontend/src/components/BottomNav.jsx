import { useLocation, useNavigate } from "react-router-dom";
import { Home, ShoppingBag, PlusCircle, User } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

function BottomNav({ onOpenProfile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { palette } = useTheme();

  const items = [
    { id: "home", label: "Home", icon: Home, path: "/home" },
    { id: "orders", label: "Orders", icon: ShoppingBag, path: "/active-orders" },
    { id: "create", label: "New", icon: PlusCircle, path: "/create-order" },
    { id: "profile", label: "Profile", icon: User, action: onOpenProfile },
  ];

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 80,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <nav
        style={{
          pointerEvents: "auto",
          width: "100%",
          maxWidth: 480,
          background: palette.navBg,
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderTop: `1px solid ${palette.border}`,
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          padding: "8px 10px 10px",
        }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.path && location.pathname === item.path;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => (item.action ? item.action() : navigate(item.path))}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 3,
                padding: "6px 0",
                border: "none",
                background: "transparent",
                color: active ? palette.accentText : palette.textMuted,
                cursor: "pointer",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 11,
                fontWeight: active ? 600 : 500,
              }}
            >
              <div
                style={{
                  padding: "4px 14px",
                  borderRadius: 12,
                  background: active ? palette.accentSoft : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon size={20} strokeWidth={active ? 2.3 : 1.9} />
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default BottomNav;
