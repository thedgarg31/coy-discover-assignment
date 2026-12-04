import { SWIPE_ACTIONS, type SwipeAction, type SwipeRequest } from "@/lib/types";

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const PROFILE_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

/** Validates an untrusted POST /swipe body. */
export function parseSwipeRequest(body: unknown): Result<SwipeRequest> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object" };
  }
  const { profileId, action } = body as Record<string, unknown>;

  if (typeof profileId !== "string" || !PROFILE_ID_PATTERN.test(profileId)) {
    return { ok: false, error: "profileId must be a non-empty identifier" };
  }
  if (typeof action !== "string" || !SWIPE_ACTIONS.includes(action as SwipeAction)) {
    return { ok: false, error: "action must be LIKE or PASS" };
  }
  return { ok: true, value: { profileId, action: action as SwipeAction } };
}
