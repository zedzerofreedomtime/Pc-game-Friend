"use client";

import Image from "next/image";
import { useState } from "react";

const fallbackByCategory: Record<string, string> = {
  CPU: "/product-images/cpu.png",
  GPU: "/product-images/gpu.png",
  RAM: "/product-images/ram.png",
  SSD: "/product-images/ssd.png",
  Mainboard: "/product-images/mainboard.png",
  PSU: "/product-images/psu.png",
  Case: "/product-images/case.png",
  Monitor: "/product-images/monitor.png",
  Keyboard: "/product-images/keyboard.png",
  Mouse: "/product-images/mouse.png",
};

export function getFallbackImage(category: string) {
  return fallbackByCategory[category] ?? "/product-images/pc-build.png";
}

export function ProductImage({
  src,
  alt,
  category,
  width,
  height,
  className = "",
}: {
  src: string;
  alt: string;
  category: string;
  width: number;
  height: number;
  className?: string;
}) {
  const fallback = getFallbackImage(category);
  const [imageSrc, setImageSrc] = useState(src || fallback);

  return (
    <Image
      src={imageSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      onError={() => {
        if (imageSrc !== fallback) {
          setImageSrc(fallback);
        }
      }}
    />
  );
}
