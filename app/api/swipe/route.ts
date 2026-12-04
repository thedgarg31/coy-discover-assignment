/**
 * POST /api/swipe  (also served at POST /swipe via a rewrite)
 * Records a LIKE or PASS for the demo user and reports whether it created a
 * mutual match. The response never explains why a match did or did not happen.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { ProfileNotFoundError, recordSwipe } from "@/lib/discover";
import { parseSwipeRequest } from "@/lib/validation";
import type { ApiError, SwipeApiResponse } from "@/lib/types";

export async function POST(req: NextRequest): Promise<NextResponse<SwipeApiResponse | ApiError>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const parsed = parseSwipeRequest(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const { duplicate, ...outcome } = await recordSwipe(
      prisma,
      getCurrentUserId(),
      parsed.value.profileId,
      parsed.value.action
    );
    const payload: SwipeApiResponse = duplicate ? { ...outcome, duplicate: true } : outcome;
    return NextResponse.json(payload, { status: duplicate ? 200 : 201 });
  } catch (err) {
    if (err instanceof ProfileNotFoundError) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    console.error("[POST /api/swipe]", err);
    return NextResponse.json({ error: "Could not record swipe" }, { status: 500 });
  }
}
