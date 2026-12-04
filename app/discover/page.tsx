import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { getFeed, getMatches } from "@/lib/discover";
import { DiscoverClient, type DiscoverView } from "./DiscoverClient";
import type { MatchItem, PublicProfile } from "@/lib/types";

export const metadata = { title: "Discover" };

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  // Per-request data: never prerender the feed at build time.
  await connection();
  const { view } = await searchParams;
  const userId = getCurrentUserId();

  let profiles: PublicProfile[] | null = null;
  let matches: MatchItem[] = [];
  try {
    [profiles, matches] = await Promise.all([getFeed(prisma, userId), getMatches(prisma, userId)]);
  } catch (err) {
    console.error("[discover page]", err); // the client renders a recoverable error state
  }

  const initialView: DiscoverView = view === "matches" ? "matches" : "discover";
  return <DiscoverClient initialProfiles={profiles} initialMatches={matches} initialView={initialView} />;
}
