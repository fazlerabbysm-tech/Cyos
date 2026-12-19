interface PriceDisplayProps {
  priceBdt: number;
  salePriceBdt?: number | null;
  size?: "sm" | "md" | "lg";
}

export function PriceDisplay({
  priceBdt,
  salePriceBdt,
  size = "sm",
}: PriceDisplayProps) {
  const hasDiscount =
    typeof salePriceBdt === "number" &&
    salePriceBdt > 0 &&
    salePriceBdt < priceBdt;

  const fontSize =
    size === "lg" ? "20px" : size === "md" ? "13.5px" : "12px";

  if (!hasDiscount) {
    return (
      <span style={{ fontSize, fontWeight: 700, color: "var(--cyos-text)" }}>
        ৳ {priceBdt.toLocaleString()}
      </span>
    );
  }

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: "8px",
        flexWrap: "wrap",
      }}
    >
      <span style={{ fontSize, fontWeight: 700, color: "var(--cyos-plum)" }}>
        ৳ {salePriceBdt.toLocaleString()}
      </span>
      <span
        style={{
          fontSize: size === "lg" ? "14px" : "11px",
          fontWeight: 500,
          color: "#8a8391",
          textDecoration: "line-through",
        }}
      >
        ৳ {priceBdt.toLocaleString()}
      </span>
    </span>
  );
}
