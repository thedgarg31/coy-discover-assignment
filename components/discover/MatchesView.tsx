"use client";

import { motion } from "framer-motion";
import { Compass, Heart, MapPin } from "lucide-react";
import { ProfilePhoto } from "@/components/ui/ProfilePhoto";
import { timeAgo } from "@/lib/format";
import type { MatchItem } from "@/lib/types";

export function MatchesView({ matches, onDiscover }: { matches: MatchItem[]; onDiscover: () => void }) {
  if (matches.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-accent-soft text-accent">
          <Heart size={28} />
        </div>
        <h2 className="text-xl font-bold tracking-tight">No matches yet</h2>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
          When someone you like also likes you, they&apos;ll show up here. Until then, your likes stay
          private.
        </p>
        <button
          onClick={onDiscover}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-bg transition-transform active:scale-95"
        >
          <Compass size={16} /> Start discovering
        </button>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 pb-6 sm:grid-cols-3" aria-label="Your matches">
      {matches.map((m, i) => (
        <motion.li
          key={m.id}
          data-testid="match-item"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: Math.min(i, 8) * 0.04 }}
          className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-2 shadow-soft"
        >
          <ProfilePhoto
            src={m.profile.photo}
            name={m.profile.name}
            sizes="(max-width: 640px) 50vw, 240px"
            className="transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-accent shadow">
            <Heart size={14} fill="currentColor" />
          </span>
          <div className="absolute inset-x-0 bottom-0 p-3 text-white">
            <p className="text-base font-bold leading-tight">
              {m.profile.name}, <span className="font-normal">{m.profile.age}</span>
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-white/80">
              <MapPin size={11} /> {m.profile.city}
            </p>
            <time dateTime={m.matchedAt} className="mt-1 block text-[0.7rem] text-white/65">
              Matched {timeAgo(m.matchedAt)}
            </time>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}
