import { describe, expect, it } from "vitest";
import { parseSwipeRequest } from "@/lib/validation";

describe("parseSwipeRequest", () => {
  it.each(["LIKE", "PASS"])("accepts a valid %s", (action) => {
    expect(parseSwipeRequest({ profileId: "profile_001", action })).toEqual({
      ok: true,
      value: { profileId: "profile_001", action },
    });
  });

  it.each([
    ["null body", null],
    ["array body", []],
    ["missing profileId", { action: "LIKE" }],
    ["empty profileId", { profileId: "", action: "LIKE" }],
    ["non-string profileId", { profileId: 7, action: "LIKE" }],
    ["injection-like profileId", { profileId: "x' OR 1=1", action: "LIKE" }],
    ["lowercase action", { profileId: "profile_001", action: "like" }],
    ["unknown action", { profileId: "profile_001", action: "SUPERLIKE" }],
    ["missing action", { profileId: "profile_001" }],
  ])("rejects %s", (_, body) => {
    expect(parseSwipeRequest(body).ok).toBe(false);
  });
});
