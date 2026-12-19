"use client";

import { weddingConfig } from "@/config/weddingConfig";

export function HeroScene({ languageDate }: { languageDate?: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F4E6D4]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={weddingConfig.assets.hero}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={weddingConfig.assets.coupleFrame}
        alt={`${weddingConfig.groomName} & ${weddingConfig.brideName}`}
        style={{
          position: "absolute",
          top: "39.5%",
          left: "50%",
          width: "51.5%",
          height: "48.5%",
          transform: "translate(-50%, -50%)",
          borderRadius: "24px",
          objectFit: "cover",
          objectPosition: "center 12%",
          pointerEvents: "none",
        }}
      />

      <span
        className="pointer-events-none m-0"
        style={{
          position: "absolute",
          top: "81.2%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          whiteSpace: "nowrap",
          fontFamily: "var(--font-script-family), 'Great Vibes', 'Alex Brush', cursive",
          fontWeight: 500,
          fontSize: "clamp(42px, 11vw, 56px)",
          lineHeight: 1,
          color: "#7A4E1D",
          letterSpacing: "0.02em",
          textShadow: "0 1px 10px rgba(255, 236, 210, 0.85)",
        }}
      >
        {weddingConfig.groomName} & {weddingConfig.brideName}
      </span>

      <p
        className="font-padauk pointer-events-none m-0 max-w-[90%] text-center text-[0.82rem] leading-relaxed text-[#6E1D2A] sm:text-[0.92rem]"
        style={{
          position: "absolute",
          top: "87.25%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          whiteSpace: "nowrap",
          lineHeight: 1.15,
          textShadow: "0 1px 8px rgba(255, 244, 226, 0.95)",
        }}
      >
        {languageDate ?? weddingConfig.event.heroDateLine.my}
      </p>
    </div>
  );
}
