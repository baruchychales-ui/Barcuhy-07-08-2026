import React from "react";
import { Camera } from "lucide-react";

import baruchyLogoFull from "./baruchy-logo-full.svg";
import baruchyLogo from "./baruchy-logo.svg";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  withCircle?: boolean;
  customLogoSrc?: string | null;
  onOpenUploadModal?: () => void;
}

export default function Logo({
  className = "",
  size = "md",
  showText = true,
  withCircle = false,
  customLogoSrc,
  onOpenUploadModal,
}: LogoProps) {
  // Size dimensions tuned for header, footer, and standalone brand displays
  const dimensions = {
    sm: { width: 42, height: 42 },
    md: { width: 56, height: 56 },
    lg: { width: 120, height: 120 },
    xl: { width: 220, height: 220 },
  }[size];

  const defaultLogoSrc = showText ? baruchyLogoFull : baruchyLogo;

  const effectiveSrc = customLogoSrc || defaultLogoSrc;

  const logoGraphic = (
    <img
      src={effectiveSrc}
      alt="Baruchy Chalés Logo"
      className="w-full h-full object-contain filter drop-shadow-md rounded-full"
      style={{
        clipPath: "circle(50% at 50% 50%)",
        WebkitClipPath: "circle(50% at 50% 50%)",
      }}
      referrerPolicy="no-referrer"
    />
  );

  const containerContent = withCircle ? (
    <div
      className="flex items-center justify-center rounded-full aspect-square bg-black/90 border border-[#e27826]/40 p-4 transition-all duration-300 shadow-2xl overflow-hidden shrink-0"
      style={{
        width: className.includes("w-") ? undefined : dimensions.width,
        height: className.includes("h-") ? undefined : dimensions.height,
        aspectRatio: "1 / 1",
        clipPath: "circle(50% at 50% 50%)",
        WebkitClipPath: "circle(50% at 50% 50%)",
      }}
      id="logo-circle-container"
    >
      <div
        className="w-full h-full flex items-center justify-center overflow-hidden rounded-full"
        style={{
          clipPath: "circle(50% at 50% 50%)",
          WebkitClipPath: "circle(50% at 50% 50%)",
        }}
      >
        {logoGraphic}
      </div>
    </div>
  ) : (
    <div
      className="flex items-center justify-center transition-all duration-300"
      style={{ width: dimensions.width, height: dimensions.height }}
      id="logo-vector-container"
    >
      {logoGraphic}
    </div>
  );

  return (
    <div className={`relative group inline-flex items-center justify-center ${className}`}>
      {containerContent}

      {onOpenUploadModal && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenUploadModal();
          }}
          className="absolute -top-1 -right-1 bg-amber-500 hover:bg-amber-400 text-black p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer z-10"
          title="Alterar foto/imagem do Logo"
          aria-label="Alterar imagem do logo"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

