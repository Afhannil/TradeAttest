import React from "react";

interface TradeAttestLogoProps {
  size?: "sm" | "md" | "lg";
  theme?: "light" | "dark";
  showWordmark?: boolean;
}

export function TradeAttestLogo({
  size = "md",
  theme = "light",
  showWordmark = true,
}: TradeAttestLogoProps) {
  const iconDims =
    size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
  const textSize =
    size === "sm"
      ? "text-[17px]"
      : size === "lg"
      ? "text-[24px]"
      : "text-[20px]";
  const wordColor = theme === "dark" ? "text-white" : "text-[#111315]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={`${iconDims} shrink-0`}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={theme === "dark" ? "#1E222A" : "#111315"}
        />
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="13"
          stroke={theme === "dark" ? "#343A46" : "#272B33"}
          strokeWidth="1.5"
        />
        {/* Rising trading volume bars */}
        <rect
          x="14"
          y="35"
          width="7.5"
          height="14"
          rx="2.5"
          fill="#FFFFFF"
          fillOpacity="0.4"
        />
        <rect
          x="24.5"
          y="25"
          width="7.5"
          height="24"
          rx="2.5"
          fill="#FFFFFF"
        />
        <rect
          x="35"
          y="15"
          width="7.5"
          height="34"
          rx="2.5"
          fill="#FF4800"
        />
        {/* Verification seal badge */}
        <circle cx="48" cy="19" r="8" fill="#FF4800" />
        <path
          d="M44.6 19.2L47.1 21.7L51.8 16.9"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <span
          className={`${textSize} font-extrabold tracking-tight ${wordColor} leading-none`}
        >
          Trade<span className="text-[#FF4800]">Attest</span>
        </span>
      )}
    </span>
  );
}
