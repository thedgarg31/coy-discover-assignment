"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { SwipeCard, type SwipeCardHandle } from "@/components/discover/SwipeCard";
import { MatchModal } from "@/components/discover/MatchModal";
import { MatchesView } from "@/components/discover/MatchesView";
import { SideRail } from "@/components/discover/SideRail";
import { CardSkeleton, CaughtUp, FeedError } from "@/components/discover/States";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api-client";
import type { MatchItem, MatchResult, PublicProfile, SwipeAction } from "@/lib/types";

export type DiscoverView = "discover" | "matches";

interface DiscoverClientProps {
  initialProfiles: PublicProfile[] | null; // null = server could not load the feed
  initialMatches: MatchItem[];
  initialView: DiscoverView;
}

const STACK_DEPTH = 3;

export function DiscoverClient({ initialProfiles, initialMatches, initialView }: DiscoverClientProps) {
  const { showToast } = useToast();
  const [view, setView] = useState<DiscoverView>(initialView);
  const [profiles, setProfiles] = useState<PublicProfile[]>(initialProfiles ?? []);
  const [matches, setMatches] = useState<MatchItem[]>(initialMatches);
  const [feedState, setFeedState] = useState<"ready" | "loading" | "error">(
    initialProfiles ? "ready" : "error"
  );
  const [celebrating, setCelebrating] = useState<MatchResult | null>(null);
  const [pulse, setPulse] = useState<{ id: number; action: SwipeAction } | null>(null);

  const topCard = useRef<SwipeCardHandle>(null);
  const swipeLock = useRef(false); // one swipe animation at a time
  const top = profiles[0];

  // ── View switching (kept in the URL so reload restores it) ───────────────
  const changeView = useCallback((next: DiscoverView) => {
    setView(next);
    const url = new URL(window.location.href);
    if (next === "matches") url.searchParams.set("view", "matches");
    else url.searchParams.delete("view");
    window.history.replaceState(null, "", url);
  }, []);

  useEffect(() => {
    if (view !== "matches") return;
    api
      .matches()
      .then((r) => setMatches(r.matches))
      .catch(() => showToast("Couldn't refresh matches", "error"));
  }, [view, showToast]);

  // ── Feed loading ─────────────────────────────────────────────────────────
  const loadFeed = useCallback(async () => {
    setFeedState("loading");
    try {
      const { profiles: fresh } = await api.feed();
      setProfiles(fresh);
      setFeedState("ready");
    } catch {
      setFeedState("error");
    }
  }, []);

  // ── Swiping ──────────────────────────────────────────────────────────────
  const acquireLock = useCallback(() => {
    if (swipeLock.current) return false;
    swipeLock.current = true;
    return true;
  }, []);

  const requestSwipe = useCallback(
    (action: SwipeAction) => {
      if (!top || celebrating || !acquireLock()) return;
      void topCard.current?.swipe(action);
    },
    [top, celebrating, acquireLock]
  );

  const handleSwiped = useCallback(
    async (profile: PublicProfile, action: SwipeAction) => {
      // Optimistically advance the stack; the backend is the source of truth.
      setProfiles((prev) => prev.filter((p) => p.id !== profile.id));
      setPulse({ id: Date.now(), action });
      swipeLock.current = false;

      try {
        const result = await api.swipe(profile.id, action);
        if (result.matched && !result.duplicate) {
          setMatches((prev) =>
            prev.some((m) => m.id === result.match.id)
              ? prev
              : [{ id: result.match.id, profile, matchedAt: new Date().toISOString() }, ...prev]
          );
          setCelebrating(result.match);
        }
      } catch {
        // Put the card back so the swipe can be retried.
        setProfiles((prev) => (prev.some((p) => p.id === profile.id) ? prev : [profile, ...prev]));
        showToast("Couldn't save that swipe. Please try again.", "error");
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!pulse) return;
    const t = setTimeout(() => setPulse(null), 650);
    return () => clearTimeout(t);
  }, [pulse]);

  // Keyboard: ← pass, → like
  useEffect(() => {
    if (view !== "discover") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.closest("input,textarea")) return;
      if (e.key === "ArrowRight") requestSwipe("LIKE");
      if (e.key === "ArrowLeft") requestSwipe("PASS");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, requestSwipe]);

  const closeCelebration = useCallback(() => setCelebrating(null), []);
  const celebrationToMatches = useCallback(() => {
    setCelebrating(null);
    changeView("matches");
  }, [changeView]);

  const actionsDisabled = !top || feedState !== "ready";

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] max-w-6xl gap-10 px-4 md:h-dvh md:px-8">
      <section
        className={`mx-auto flex w-full min-w-0 flex-1 flex-col pt-4 md:pt-8 ${
          view === "discover" ? "max-w-[440px]" : "max-w-3xl"
        }`}
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="md:hidden">
            <Logo size={28} />
          </div>
          <h1 className="hidden text-3xl font-bold tracking-tight md:block">
            {view === "matches" ? "Your matches" : "Discover"}
          </h1>
          <ViewSwitch view={view} matchCount={matches.length} onChange={changeView} />
        </header>

        {view === "discover" ? (
          <>
            <p className="mt-3 h-5 text-xs font-medium text-muted" aria-live="polite">
              {feedState === "ready" && profiles.length > 0 && `${profiles.length} people to discover`}
            </p>

            {/* Card stack */}
            <div className="relative mt-5 min-h-0 flex-1">
              {feedState === "loading" && <CardSkeleton />}
              {feedState === "error" && <FeedError onRetry={loadFeed} retrying={false} />}
              {feedState === "ready" && !top && (
                <CaughtUp
                  onRefresh={loadFeed}
                  onViewMatches={() => changeView("matches")}
                  refreshing={false}
                />
              )}
              {feedState === "ready" &&
                profiles
                  .slice(0, STACK_DEPTH)
                  .map((profile, depth) => (
                    <SwipeCard
                      key={profile.id}
                      ref={depth === 0 ? topCard : undefined}
                      profile={profile}
                      depth={depth}
                      onSwipeStart={acquireLock}
                      onSwiped={handleSwiped}
                    />
                  ))
                  .reverse()}

              <AnimatePresence>
                {pulse && (
                  <motion.div
                    key={pulse.id}
                    aria-hidden
                    className={`pointer-events-none absolute left-1/2 top-1/2 z-20 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${
                      pulse.action === "LIKE" ? "bg-accent text-accent-ink" : "bg-surface text-pass"
                    } shadow-card`}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: pulse.action === "LIKE" ? 1 : 0.85 }}
                    exit={{ scale: 1.4, opacity: 0 }}
                    transition={{ duration: 0.28 }}
                  >
                    {pulse.action === "LIKE" ? <Heart size={42} fill="currentColor" /> : <X size={40} />}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action bar */}
            <div className="flex items-center justify-center gap-6 py-5 md:py-7">
              <ActionButton
                label="Pass"
                disabled={actionsDisabled}
                onClick={() => requestSwipe("PASS")}
                className="h-16 w-16 border border-line bg-surface text-pass hover:text-ink"
              >
                <X size={30} strokeWidth={2.6} />
              </ActionButton>
              <ActionButton
                label="Like"
                disabled={actionsDisabled}
                onClick={() => requestSwipe("LIKE")}
                className="h-[4.5rem] w-[4.5rem] bg-accent text-accent-ink"
              >
                <Heart size={32} fill="currentColor" strokeWidth={0} />
              </ActionButton>
            </div>
          </>
        ) : (
          <div className="scrollbar-thin mt-5 flex min-h-0 flex-1 flex-col overflow-y-auto">
            <MatchesView matches={matches} onDiscover={() => changeView("discover")} />
          </div>
        )}
      </section>

      {view === "discover" && <SideRail matches={matches} onViewMatches={() => changeView("matches")} />}

      <MatchModal match={celebrating} onContinue={closeCelebration} onViewMatches={celebrationToMatches} />
    </div>
  );
}

function ViewSwitch({
  view,
  matchCount,
  onChange,
}: {
  view: DiscoverView;
  matchCount: number;
  onChange: (v: DiscoverView) => void;
}) {
  const tabs: { id: DiscoverView; label: string }[] = [
    { id: "discover", label: "Discover" },
    { id: "matches", label: "Matches" },
  ];
  return (
    <div
      role="tablist"
      aria-label="Discover sections"
      className="flex rounded-full border border-line bg-surface p-1 shadow-soft"
    >
      {tabs.map((t) => {
        const active = view === t.id;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={`relative rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              active ? "text-bg" : "text-muted hover:text-ink"
            }`}
          >
            {active && (
              <motion.span
                layoutId="view-pill"
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {t.label}
              {t.id === "matches" && matchCount > 0 && (
                <span
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.7rem] ${
                    active ? "bg-accent text-accent-ink" : "bg-accent-soft text-accent"
                  }`}
                >
                  {matchCount}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ActionButton({
  label,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={`${label} (${label === "Like" ? "→" : "←"})`}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.9 }}
      className={`grid place-items-center rounded-full shadow-card transition-colors disabled:pointer-events-none disabled:opacity-40 ${className}`}
      onClick={props.onClick}
      disabled={props.disabled}
    >
      {children}
    </motion.button>
  );
}
