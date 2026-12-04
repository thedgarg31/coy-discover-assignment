/** Typed browser-side wrappers around the three Discover endpoints. */
import type { FeedResponse, MatchesResponse, SwipeAction, SwipeApiResponse } from "@/lib/types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { cache: "no-store", ...init });
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new ApiError(body.error ?? "Something went wrong", res.status);
  return body;
}

export const api = {
  feed: () => request<FeedResponse>("/api/feed"),
  matches: () => request<MatchesResponse>("/api/matches"),
  swipe: (profileId: string, action: SwipeAction) =>
    request<SwipeApiResponse>("/api/swipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, action }),
    }),
};
