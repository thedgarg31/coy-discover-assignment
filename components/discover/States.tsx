"use client";

import { Heart, LoaderCircle, RefreshCw, Sparkles, WifiOff } from "lucide-react";

export function CaughtUp({
  onRefresh,
  onViewMatches,
  refreshing,
}: {
  onRefresh: () => void;
  onViewMatches: () => void;
  refreshing: boolean;
}) {
  return (
    <div
      data-testid="empty-feed"
      className="absolute inset-0 flex flex-col items-center justify-center rounded-[28px] border border-dashed border-line bg-surface px-8 text-center"
    >
      <div className="relative mb-6">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-accent-soft text-accent">
          <Sparkles size={34} />
        </div>
        <span className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-surface text-accent shadow-soft">
          <Heart size={14} fill="currentColor" />
        </span>
      </div>
      <h2 className="text-2xl font-bold tracking-tight">You&apos;re all caught up!</h2>
      <p className="mt-2 max-w-[17rem] text-sm leading-relaxed text-muted">
        There are no more profiles to discover right now. Check back later for new people.
      </p>
      <div className="mt-7 flex w-full max-w-[16rem] flex-col gap-2.5">
        <button
          onClick={onViewMatches}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-semibold text-accent-ink shadow-soft transition-transform active:scale-95"
        >
          <Heart size={16} fill="currentColor" /> See your matches
        </button>
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface py-3 text-sm font-semibold text-ink-2 transition-colors hover:bg-surface-2 disabled:opacity-60"
        >
          {refreshing ? <LoaderCircle size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          Refresh feed
        </button>
      </div>
    </div>
  );
}

export function FeedError({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) {
  return (
    <div
      role="alert"
      className="absolute inset-0 flex flex-col items-center justify-center rounded-[28px] border border-line bg-surface px-8 text-center"
    >
      <div className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-surface-2 text-muted">
        <WifiOff size={28} />
      </div>
      <h2 className="text-xl font-bold tracking-tight">Couldn&apos;t load profiles</h2>
      <p className="mt-2 max-w-[16rem] text-sm text-muted">Check your connection and try again.</p>
      <button
        onClick={onRetry}
        disabled={retrying}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-bg disabled:opacity-60"
      >
        {retrying ? <LoaderCircle size={16} className="animate-spin" /> : <RefreshCw size={16} />} Try again
      </button>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profiles" className="skeleton absolute inset-0 rounded-[28px]">
      <div className="absolute inset-x-6 bottom-6 space-y-3">
        <div className="h-7 w-1/2 rounded-full bg-line" />
        <div className="h-4 w-1/3 rounded-full bg-line" />
        <div className="h-4 w-4/5 rounded-full bg-line" />
      </div>
    </div>
  );
}
