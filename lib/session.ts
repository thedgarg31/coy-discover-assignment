import { DEMO_USER_ID } from "@/lib/constants";

/**
 * Resolves the acting user on the server.
 *
 * This prototype has a single demo user and no authentication, so the ID is
 * fixed server-side and never taken from the request. Swapping this function
 * for a real session lookup is the only change needed to add auth.
 */
export function getCurrentUserId(): string {
  return DEMO_USER_ID;
}
