"use client";

import Image from "next/image";
import { useState } from "react";

interface ProfilePhotoProps {
  src: string;
  name: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/** Fills its (relative) parent. Falls back to initials if the image fails. */
export function ProfilePhoto({ src, name, className = "", sizes = "400px", priority }: ProfilePhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const initials = name
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    return (
      <div
        role="img"
        aria-label={name}
        className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent-soft to-surface-2 font-display text-5xl font-semibold text-accent ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={name}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized
      draggable={false}
      onError={() => setFailed(true)}
      className={`object-cover select-none ${className}`}
    />
  );
}
