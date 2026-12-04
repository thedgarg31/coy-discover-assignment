"use client";

import { EyeOff, Heart, Lock, ShieldCheck } from "lucide-react";
import { ProfilePhoto } from "@/components/ui/ProfilePhoto";
import type { MatchItem } from "@/lib/types";

/** Desktop-only companion column: recent matches, privacy promise, shortcuts. */
export function SideRail({ matches, onViewMatches }: { matches: MatchItem[]; onViewMatches: () => void }) {
  return (
    <aside className="hidden w-72 shrink-0 flex-col gap-4 py-8 xl:flex">
      <section className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">Recent matches</h3>
          {matches.length > 0 && (
            <button onClick={onViewMatches} className="text-xs font-semibold text-accent hover:underline">
              See all
            </button>
          )}
        </div>
        {matches.length === 0 ? (
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Mutual likes appear here. One-sided likes never do.
          </p>
        ) : (
          <ul className="mt-4 flex -space-x-3">
            {matches.slice(0, 6).map((m) => (
              <li
                key={m.id}
                title={m.profile.name}
                className="relative h-12 w-12 overflow-hidden rounded-full border-[3px] border-surface bg-surface-2"
              >
                <ProfilePhoto src={m.profile.photo} name={m.profile.name} sizes="48px" />
              </li>
            ))}
            {matches.length > 6 && (
              <li className="grid h-12 w-12 place-items-center rounded-full border-[3px] border-surface bg-accent-soft text-xs font-bold text-accent">
                +{matches.length - 6}
              </li>
            )}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-line bg-surface p-5 shadow-soft">
        <h3 className="flex items-center gap-2 text-sm font-bold">
          <ShieldCheck size={16} className="text-like" /> The Coy promise
        </h3>
        <ul className="mt-3 space-y-3 text-sm leading-snug text-ink-2">
          <li className="flex gap-2.5">
            <EyeOff size={16} className="mt-0.5 shrink-0 text-muted" />
            Nobody can see who liked them.
          </li>
          <li className="flex gap-2.5">
            <Heart size={16} className="mt-0.5 shrink-0 text-muted" />A match appears only when the like is
            mutual.
          </li>
          <li className="flex gap-2.5">
            <Lock size={16} className="mt-0.5 shrink-0 text-muted" />
            Passing is silent. No one is ever told.
          </li>
        </ul>
      </section>

      <section className="rounded-3xl border border-line bg-surface p-5 text-sm shadow-soft">
        <h3 className="font-bold">Shortcuts</h3>
        <dl className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-ink-2">
          <dt>
            <kbd className="rounded-md border border-line bg-surface-2 px-2 py-0.5 font-sans text-xs">←</kbd>
          </dt>
          <dd>Pass</dd>
          <dt>
            <kbd className="rounded-md border border-line bg-surface-2 px-2 py-0.5 font-sans text-xs">→</kbd>
          </dt>
          <dd>Like</dd>
        </dl>
      </section>
    </aside>
  );
}
