"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Lock } from "lucide-react";
import { ProfilePhoto } from "@/components/ui/ProfilePhoto";
import type { MatchResult } from "@/lib/types";

interface MatchModalProps {
  match: MatchResult | null;
  onContinue: () => void;
  onViewMatches: () => void;
}

const YOU_PHOTO = "/avatars/you.svg";

/** Celebration overlay shown once, for the swipe that created the match. */
export function MatchModal({ match, onContinue, onViewMatches }: MatchModalProps) {
  const primaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!match) return;
    primaryRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onContinue();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [match, onContinue]);

  return (
    <AnimatePresence>
      {match && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[radial-gradient(120%_80%_at_50%_0%,#ff5c86_0%,#9b2a5c_45%,#2a0f24_100%)] p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <FloatingHearts />

          <motion.div
            className="relative flex w-full max-w-sm flex-col items-center text-center text-white"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 22, delay: 0.05 }}
          >
            <div className="relative mb-8 flex h-48 w-full items-center justify-center">
              <motion.div
                className="relative h-44 w-32 overflow-hidden rounded-3xl border-4 border-white shadow-2xl"
                initial={{ x: -80, rotate: -20, opacity: 0 }}
                animate={{ x: 18, rotate: -8, opacity: 1 }}
                transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.1 }}
              >
                <ProfilePhoto src={YOU_PHOTO} name="You" sizes="128px" />
              </motion.div>
              <motion.div
                className="relative h-44 w-32 overflow-hidden rounded-3xl border-4 border-white shadow-2xl"
                initial={{ x: 80, rotate: 20, opacity: 0 }}
                animate={{ x: -18, rotate: 8, opacity: 1 }}
                transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.15 }}
              >
                <ProfilePhoto src={match.profile.photo} name={match.profile.name} sizes="128px" />
              </motion.div>
              <motion.div
                className="absolute bottom-0 grid h-14 w-14 place-items-center rounded-full bg-white text-[#e8436e] shadow-xl"
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.25, 1] }}
                transition={{ delay: 0.35, duration: 0.5 }}
              >
                <Heart size={26} fill="currentColor" />
              </motion.div>
            </div>

            <h2 id="match-title" className="font-display text-5xl font-semibold italic tracking-tight">
              It&apos;s a match!
            </h2>
            <p className="mt-3 text-base text-white/85">
              You and <strong className="font-semibold text-white">{match.profile.name}</strong> liked each
              other.
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-white/65">
              <Lock size={12} /> Only the two of you know.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3">
              <button
                ref={primaryRef}
                onClick={onViewMatches}
                className="w-full rounded-full bg-white py-3.5 font-semibold text-[#9b2a5c] shadow-lg transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                View matches
              </button>
              <button
                onClick={onContinue}
                className="w-full rounded-full border border-white/40 py-3.5 font-semibold text-white transition-colors hover:bg-white/10 active:scale-[0.98]"
              >
                Keep discovering
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function FloatingHearts() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: 14 }, (_, i) => (
        <motion.span
          key={i}
          className="absolute text-white/25"
          style={{ left: `${(i * 37) % 100}%`, bottom: -40 }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -900, opacity: [0, 1, 0] }}
          transition={{ duration: 4 + (i % 4), delay: (i % 7) * 0.35, repeat: Infinity, ease: "easeOut" }}
        >
          <Heart size={14 + (i % 4) * 8} fill="currentColor" />
        </motion.span>
      ))}
    </div>
  );
}
