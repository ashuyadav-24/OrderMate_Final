import { useLocation, useNavigate } from "react-router-dom";
import { Home, ShoppingBag, PlusCircle, User } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

function BottomNav({ onOpenProfile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { palette, isDark } = useTheme();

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
        padding: "0 16px calc(12px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <nav
        style={{
          pointerEvents: "auto",
          width: "100%",
          maxWidth: 448,
          background: palette.navBg,
          backdropFilter: "blur(22px)",
          WebkitBackdropFilter: "blur(22px)",
          border: `1px solid ${palette.border}`,
          borderRadius: 26,
          boxShadow: isDark
            ? "0 14px 36px rgba(0, 0, 0, 0.55)"
            : "0 12px 32px rgba(23, 21, 19, 0.10)",
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          padding: "7px 8px",
        }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.path && location.pathname === item.path;
          return (
            <button
              key={item.id}
              type="button"
              className="om-tap"
              onClick={() => (item.action ? item.action() : navigate(item.path))}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                padding: "7px 4px",
                borderRadius: 18,
                border: "none",
                background: active
                  ? isDark
                    ? palette.accentSoft
                    : palette.accentDark
                  : "transparent",
                color: active
                  ? isDark
                    ? palette.accentText
                    : "#FFFFFF"
                  : palette.textMuted,
                cursor: "pointer",
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 11,
                fontWeight: active ? 700 : 500,
                transition: "all 0.2s ease",
              }}
            >
              <Icon size={19} strokeWidth={active ? 2.4 : 1.9} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default BottomNav;
