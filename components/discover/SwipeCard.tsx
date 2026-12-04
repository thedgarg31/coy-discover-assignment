"use client";

import { useImperativeHandle, useRef, type Ref } from "react";
import { animate, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { MapPin } from "lucide-react";
import { ProfilePhoto } from "@/components/ui/ProfilePhoto";
import type { PublicProfile, SwipeAction } from "@/lib/types";

/** Distance (px) or flick velocity (px/s) needed to commit a swipe. */
export const SWIPE_DISTANCE = 110;
export const SWIPE_VELOCITY = 600;

export interface SwipeCardHandle {
  /** Programmatic swipe (buttons / keyboard). Resolves when the card has left. */
  swipe: (action: SwipeAction) => Promise<void>;
}

interface SwipeCardProps {
  profile: PublicProfile;
  /** 0 = top (interactive), 1–2 = peeking behind. */
  depth: number;
  ref?: Ref<SwipeCardHandle>;
  /** Asked before a drag commits; returns false if another swipe is in flight. */
  onSwipeStart: () => boolean;
  /** Called after the fly-out animation finishes. */
  onSwiped: (profile: PublicProfile, action: SwipeAction) => void;
}

export function SwipeCard({ profile, depth, ref, onSwipeStart, onSwiped }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-320, 0, 320], [-16, 0, 16]);
  const likeOpacity = useTransform(x, [24, SWIPE_DISTANCE], [0, 1]);
  const passOpacity = useTransform(x, [-SWIPE_DISTANCE, -24], [1, 0]);
  const leaving = useRef(false);
  const isTop = depth === 0;

  async function flyOut(action: SwipeAction) {
    if (leaving.current) return;
    leaving.current = true;
    const width = typeof window === "undefined" ? 600 : window.innerWidth;
    const flight = animate(x, (action === "LIKE" ? 1 : -1) * (width * 0.6 + 320), {
      type: "tween",
      duration: 0.32,
      ease: [0.32, 0.72, 0, 1],
    });
    // Never let a stalled animation frame (background tab, reduced motion) block the swipe.
    await Promise.race([flight.finished, new Promise((r) => setTimeout(r, 450))]);
    onSwiped(profile, action);
  }

  useImperativeHandle(ref, () => ({ swipe: flyOut }));

  function handleDragEnd(_: unknown, info: PanInfo) {
    const { offset, velocity } = info;
    const commit =
      Math.abs(offset.x) > SWIPE_DISTANCE ||
      (Math.abs(velocity.x) > SWIPE_VELOCITY && Math.abs(offset.x) > 30);
    if (commit && onSwipeStart()) {
      void flyOut(offset.x > 0 ? "LIKE" : "PASS");
    } else {
      animate(x, 0, { type: "spring", stiffness: 420, damping: 30 });
    }
  }

  return (
    // Outer layer: position in the stack (scaled from the top edge so cards peek above).
    <motion.div
      className={`absolute inset-0 ${isTop ? "" : "pointer-events-none"}`}
      style={{ zIndex: 10 - depth, originY: 0 }}
      initial={false}
      animate={{ scale: 1 - depth * 0.045, y: depth * -12, opacity: depth > 1 ? 0.6 : 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Inner layer: the draggable card, rotating around its centre. */}
      <motion.article
        aria-label={`${profile.name}, ${profile.age}`}
        aria-hidden={!isTop}
        data-testid={isTop ? "top-card" : undefined}
        data-profile-id={profile.id}
        className={`absolute inset-0 overflow-hidden rounded-[28px] bg-surface-2 shadow-card select-none ${
          isTop ? "cursor-grab active:cursor-grabbing" : ""
        }`}
        style={{ x, rotate, touchAction: "pan-y" }}
        drag={isTop ? "x" : false}
        dragSnapToOrigin={false}
        dragElastic={0.9}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
      >
        <ProfilePhoto
          src={profile.photo}
          name={profile.name}
          priority={depth < 2}
          sizes="(max-width: 768px) 100vw, 440px"
        />

        {/* Legibility scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 via-45% to-transparent" />

        {/* Drag feedback stamps */}
        {isTop && (
          <>
            <motion.div
              style={{ opacity: likeOpacity }}
              className="pointer-events-none absolute left-5 top-6 -rotate-12 rounded-xl border-[3px] border-like bg-black/10 px-3 py-1 text-2xl font-extrabold tracking-[0.15em] text-like backdrop-blur-sm"
            >
              LIKE
            </motion.div>
            <motion.div
              style={{ opacity: passOpacity }}
              className="pointer-events-none absolute right-5 top-6 rotate-12 rounded-xl border-[3px] border-white/90 bg-black/10 px-3 py-1 text-2xl font-extrabold tracking-[0.15em] text-white backdrop-blur-sm"
            >
              PASS
            </motion.div>
          </>
        )}

        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
          <h2 className="flex items-baseline gap-2 text-[1.9rem] font-bold leading-none tracking-tight">
            {profile.name}
            <span className="text-[1.6rem] font-normal text-white/85">{profile.age}</span>
          </h2>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-white/80">
            <MapPin size={14} /> {profile.city}
          </p>
          <p className="mt-3 line-clamp-3 text-[0.95rem] leading-snug text-white/90">{profile.bio}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Interests">
            {profile.interests.map((interest) => (
              <li
                key={interest}
                className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md"
              >
                {interest}
              </li>
            ))}
          </ul>
        </div>
      </motion.article>
    </motion.div>
  );
}
