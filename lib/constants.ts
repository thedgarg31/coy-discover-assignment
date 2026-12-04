/** The single demo user – stable across restarts */
export const DEMO_USER_ID = "demo_user_001";
export const DEMO_USER_NAME = "You";

/**
 * Profile IDs that have already liked the demo user (seeded incoming interests).
 * This is a server-side-only constant; it is NEVER sent to the browser.
 */
export const SEEDED_INCOMING_LIKES = [
  "profile_002",
  "profile_005",
  "profile_009",
  "profile_014",
  "profile_021",
];
