import { describe, expect, it } from "vitest";
import { isParishCouncilVotingOpen } from "./parish-council-voting";

describe("parish council voting deadline", () => {
  it("remains open through Dec. 20 at 11:59:59 PM Mountain Time", () => {
    expect(
      isParishCouncilVotingOpen(new Date("2026-12-21T06:59:59.999Z"))
    ).toBe(true);
  });

  it("closes at midnight Mountain Time on Dec. 21", () => {
    expect(
      isParishCouncilVotingOpen(new Date("2026-12-21T07:00:00.000Z"))
    ).toBe(false);
  });
});
