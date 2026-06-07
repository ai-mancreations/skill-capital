"use client";

import React, { useState, useCallback } from "react";
import Image, { ImageProps } from "next/image";

// ── Types ──────────────────────────────────────────────────────────────────

interface ImageFallbackProps extends Omit<ImageProps, "onError"> {
  fallbackSrc?: string;
  fallbackText?: string;
  fallbackClassName?: string;
  showTextBadge?: boolean;
}

// ── Constants ─────────────────────────────────────────────────────────────

const DEFAULT_FALLBACK_SRC =
  "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=400&q=80&auto=format&fit=crop";

const PLACEHOLDER_COLORS = [
  "#1a1a2e",
  "#16213e",
  "#0f3460",
  "#533483",
  "#1a1a1a",
];

// ── Text Badge Fallback ────────────────────────────────────────────────────

function TextBadgeFallback({
  text,
  className,
  width,
  height,
}: {
  text: string;
  className?: string;
  width?: number | string;
  height?: number | string;
}) {
  const initials = text
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

  const colorIndex =
    text.charCodeAt(0) % PLACEHOLDER_COLORS.length;
  const bgColor = PLACEHOLDER_COLORS[colorIndex];

  const styleWidth =
    typeof width === "number" ? `${width}px` : width ?? "100%";
  const styleHeight =
    typeof height === "number" ? `${height}px` : height ?? "100%";

  return (
    <div
      className={`flex items-center justify-center rounded select-none ${className ?? ""}`}
      style={{
        width: styleWidth,
        height: styleHeight,
        backgroundColor: bgColor,
        border: "1px solid rgba(255,255,255,0.08)",
      }}
      aria-label={text}
      role="img"
    >
      <span
        className="font-bold text-white/70 tracking-widest"
        style={{
          fontFamily: "var(--font-rajdhani)",
          fontSize:
            typeof height === "number" && height < 60 ? "10px" : "13px",
          letterSpacing: "0.15em",
        }}
      >
        {initials || text.slice(0, 4).toUpperCase()}
      </span>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────

export default function ImageFallback({
  src,
  alt,
  fallbackSrc,
  fallbackText,
  fallbackClassName,
  showTextBadge = false,
  className,
  width,
  height,
  ...props
}: ImageFallbackProps) {
  const [imgSrc, setImgSrc] = useState<string | typeof src>(src);
  const [hasError, setHasError] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);

  const handleError = useCallback(() => {
    if (!usedFallback) {
      // First failure: try the provided fallbackSrc
      const nextSrc = fallbackSrc ?? DEFAULT_FALLBACK_SRC;
      setImgSrc(nextSrc);
      setUsedFallback(true);
    } else {
      // Second failure: switch to text badge or show nothing
      setHasError(true);
    }
  }, [fallbackSrc, usedFallback]);

  // If both image sources failed and showTextBadge or fallbackText is set
  if (hasError || (showTextBadge && !imgSrc)) {
    const label = fallbackText ?? (typeof alt === "string" ? alt : "Image");
    return (
      <TextBadgeFallback
        text={label}
        className={fallbackClassName ?? className}
        width={width}
        height={height}
      />
    );
  }

  return (
    <Image
      src={imgSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      onError={handleError}
      {...props}
    />
  );
}

// ── Logo variant ───────────────────────────────────────────────────────────

export function LogoImageFallback({
  src,
  alt,
  className,
  width = 120,
  height = 40,
  fallbackText,
}: {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  fallbackText?: string;
}) {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  const handleError = useCallback(() => {
    setHasError(true);
  }, []);

  const label = fallbackText ?? alt;

  if (hasError) {
    return (
      <div
        className={`flex items-center justify-center px-3 py-1 rounded ${className ?? ""}`}
        style={{
          border: "1px solid rgba(255,255,255,0.12)",
          background: "rgba(255,255,255,0.04)",
          minWidth: width,
          height,
        }}
        aria-label={label}
        role="img"
      >
        <span
          className="text-white/50 font-semibold tracking-wider text-xs whitespace-nowrap"
          style={{ fontFamily: "var(--font-rajdhani)" }}
        >
          {label.toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      onError={handleError}
      style={{ objectFit: "contain" }}
    />
  );
}
