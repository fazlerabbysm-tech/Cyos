import Link from "next/link";

interface CyosLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg" | "xl";
}

export function CyosLogo({ variant = "dark", size = "md" }: CyosLogoProps) {
  const isLightBg = variant === "light";
  const fontSize =
    size === "xl"
      ? "3.8rem"
      : size === "lg"
      ? "2.6rem"
      : size === "sm"
      ? "1.65rem"
      : "2.15rem";
  const subFontSize =
    size === "xl"
      ? "0.95rem"
      : size === "lg"
      ? "0.68rem"
      : size === "sm"
      ? "0.5rem"
      : "0.6rem";

  return (
    <Link
      href="/"
      aria-label="CYOS — Create Your Own Style"
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        lineHeight: 1,
        userSelect: "none",
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-serif), Georgia, serif",
          fontWeight: 700,
          fontSize,
          letterSpacing: "0.04em",
          background: isLightBg
            ? "linear-gradient(180deg, #4b2a5e 0%, #2b1239 100%)"
            : "linear-gradient(180deg, #f3dcc8 0%, #b88a6d 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        CYOS
      </span>
      <span
        style={{
          marginTop: "2px",
          padding: "2px 8px",
          fontFamily: "var(--font-serif), Georgia, serif",
          fontSize: subFontSize,
          letterSpacing: "0.05em",
          color: isLightBg ? "#f3dcc8" : "#2b1239",
          background: isLightBg
            ? "#3b1e4d"
            : "linear-gradient(90deg, #e9cdb6 0%, #caa185 100%)",
          borderRadius: "1px",
          whiteSpace: "nowrap",
        }}
      >
        Create Your Own Style
      </span>
    </Link>
  );
}
