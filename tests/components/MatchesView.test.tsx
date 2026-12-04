// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MatchesView } from "@/components/discover/MatchesView";
import type { MatchItem } from "@/lib/types";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  default: (props: Record<string, unknown>) => <img {...(props as object)} />,
}));

const match: MatchItem = {
  id: "m1",
  matchedAt: new Date().toISOString(),
  profile: {
    id: "profile_002",
    name: "Priya",
    age: 24,
    photo: "/avatars/profile_002.svg",
    bio: "",
    city: "Mumbai",
    interests: [],
  },
};

describe("MatchesView", () => {
  it("shows an empty state with a way back to Discover", async () => {
    const onDiscover = vi.fn();
    render(<MatchesView matches={[]} onDiscover={onDiscover} />);
    expect(screen.getByText("No matches yet")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /start discovering/i }));
    expect(onDiscover).toHaveBeenCalledOnce();
  });

  it("renders name, age, city and match time for each match", () => {
    render(<MatchesView matches={[match]} onDiscover={() => {}} />);
    const items = screen.getAllByTestId("match-item");
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent("Priya, 24");
    expect(items[0]).toHaveTextContent("Mumbai");
    expect(items[0]).toHaveTextContent("Matched just now");
  });
});
