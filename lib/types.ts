// Shared API contract types. These are the ONLY shapes that leave the server.

export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  interests: string[];
}

export interface FeedResponse {
  profiles: PublicProfile[];
}

export const SWIPE_ACTIONS = ["LIKE", "PASS"] as const;
export type SwipeAction = (typeof SWIPE_ACTIONS)[number];

export interface SwipeRequest {
  profileId: string;
  action: SwipeAction;
}

export interface MatchProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  city: string;
}

export interface MatchResult {
  id: string;
  profile: MatchProfile;
}

/** `duplicate` is only present when the same swipe was already recorded. */
export type SwipeApiResponse =
  | { success: true; matched: false; duplicate?: true }
  | { success: true; matched: true; match: MatchResult; duplicate?: true };

export interface MatchItem {
  id: string;
  profile: PublicProfile;
  matchedAt: string;
}

export interface MatchesResponse {
  matches: MatchItem[];
}

export interface ApiError {
  error: string;
}
