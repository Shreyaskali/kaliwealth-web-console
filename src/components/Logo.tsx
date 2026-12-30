/**
 * KaliWealth logo — always the official asset (public/assets/*), never redrawn.
 * Variants mirror the website: logo-on-light for light surfaces,
 * logo-on-dark for dark surfaces, mark for tight spaces (sidebar collapsed).
 */
export function Logo({ variant = "light", height = 30 }: { variant?: "light" | "dark"; height?: number }) {
  return (
    <img
      src={variant === "dark" ? "/assets/logo-on-dark.png" : "/assets/logo-on-light.png"}
      alt="KaliWealth"
      height={height}
      style={{ height, width: "auto", display: "block", flexShrink: 0, alignSelf: "flex-start", maxWidth: "100%" }}
    />
  );
}

export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <img
      src="/assets/mark.png"
      alt="KaliWealth"
      width={size}
      height={size}
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.src.endsWith("logo-on-light.png")) {
          img.src = "/assets/logo-on-light.png";
          img.style.height = `${Math.round(size * 0.72)}px`;
          img.style.width = "auto";
        }
      }}
      style={{ width: size, height: size, display: "block", objectFit: "contain", flexShrink: 0, alignSelf: "flex-start" }}
    />
  );
}
