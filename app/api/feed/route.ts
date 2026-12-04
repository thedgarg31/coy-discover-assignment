/**
 * GET /api/feed  (also served at GET /feed via a rewrite)
 * Profiles the demo user has not swiped on yet. Contains no matching metadata.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { getFeed } from "@/lib/discover";
import type { ApiError, FeedResponse } from "@/lib/types";

export async function GET(): Promise<NextResponse<FeedResponse | ApiError>> {
  try {
    const profiles = await getFeed(prisma, getCurrentUserId());
    return NextResponse.json({ profiles }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[GET /api/feed]", err);
    return NextResponse.json({ error: "Could not load feed" }, { status: 500 });
  }
}
