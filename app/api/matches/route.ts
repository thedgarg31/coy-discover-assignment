/**
 * GET /api/matches  (also served at GET /matches via a rewrite)
 * Confirmed mutual matches only. Unmatched incoming likes are never returned.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { getMatches } from "@/lib/discover";
import type { ApiError, MatchesResponse } from "@/lib/types";

export async function GET(): Promise<NextResponse<MatchesResponse | ApiError>> {
  try {
    const matches = await getMatches(prisma, getCurrentUserId());
    return NextResponse.json({ matches }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[GET /api/matches]", err);
    return NextResponse.json({ error: "Could not load matches" }, { status: 500 });
  }
}
