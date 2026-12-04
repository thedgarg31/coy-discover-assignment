import { describe, expect, it } from "vitest";
import { timeAgo } from "@/lib/format";

const now = Date.parse("2026-12-04T12:00:00Z");
const ago = (ms: number) => new Date(now - ms).toISOString();

describe("timeAgo", () => {
  it.each([
    [10_000, "just now"],
    [5 * 60_000, "5m ago"],
    [3 * 3_600_000, "3h ago"],
    [2 * 86_400_000, "2d ago"],
  ])("formats %ims as %s", (ms, expected) => {
    expect(timeAgo(ago(ms), now)).toBe(expected);
  });
});
