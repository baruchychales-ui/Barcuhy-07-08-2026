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
  withCircle = true,
  customLogoSrc,
  onOpenUploadModal,
}: LogoProps) {
  // Size dimensions tuned for circle container (+10% increase from original 42/56/120/220)
  const circleDimensions = {
    sm: { width: 46, height: 46 },
    md: { width: 62, height: 62 },
    lg: { width: 132, height: 132 },
    xl: { width: 242, height: 242 },
  }[size];

  // Base dimensions without circle (-10% decrease)
  const baseDimensions = {
    sm: { width: 38, height: 38 },
    md: { width: 50, height: 50 },
    lg: { width: 108, height: 108 },
    xl: { width: 198, height: 198 },
  }[size];

  const defaultLogoSrc = showText ? baruchyLogoFull : baruchyLogo;

  const effectiveSrc = customLogoSrc || defaultLogoSrc;

  // Logo graphic scaled down by 10%
  const logoGraphic = (
    <img
      src={effectiveSrc}
      alt="Baruchy Chalés Logo"
      className="w-[90%] h-[90%] max-w-full max-h-full object-contain filter drop-shadow-md transform scale-90"
      referrerPolicy="no-referrer"
    />
  );

  const containerContent = withCircle ? (
    <div
      className="flex items-center justify-center rounded-full aspect-square bg-black/90 border border-[#e27826]/40 p-2 transition-all duration-300 shadow-2xl overflow-hidden shrink-0"
      style={{
        width: className.includes("w-") ? undefined : circleDimensions.width,
        height: className.includes("h-") ? undefined : circleDimensions.height,
        aspectRatio: "1 / 1",
      }}
      id="logo-circle-container"
    >
      <div className="w-full h-full flex items-center justify-center overflow-hidden">
        {logoGraphic}
      </div>
    </div>
  ) : (
    <div
      className="flex items-center justify-center transition-all duration-300"
      style={{
        width: baseDimensions.width,
        height: baseDimensions.height,
      }}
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

