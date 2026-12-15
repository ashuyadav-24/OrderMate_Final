import { Handshake } from "lucide-react";

function BrandLogo({ size = 34, onHero = false }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.32),
        background: onHero
          ? "rgba(255, 255, 255, 0.18)"
          : "linear-gradient(135deg, #EA580C 0%, #C2410C 100%)",
        border: onHero ? "1px solid rgba(255, 255, 255, 0.28)" : "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: onHero ? "none" : "0 4px 12px rgba(234, 88, 12, 0.25)",
      }}
    >
      <Handshake
        size={Math.round(size * 0.58)}
        color="#FFFFFF"
        strokeWidth={2.1}
      />
    </div>
  );
}

export default BrandLogo;
