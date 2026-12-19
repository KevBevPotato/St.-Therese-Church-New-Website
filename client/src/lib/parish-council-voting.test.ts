import { describe, expect, it } from "vitest";
import { isParishCouncilVotingOpen } from "./parish-council-voting";

describe("parish council voting deadline", () => {
  it("remains open through Dec. 23 at 11:59 PM Mountain Time", () => {
    expect(
      isParishCouncilVotingOpen(new Date("2026-12-24T06:59:59.999Z"))
    ).toBe(true);
  });

  it("closes at 1:00 AM Mountain Time on Dec. 24", () => {
    expect(
      isParishCouncilVotingOpen(new Date("2026-12-24T08:00:00.000Z"))
    ).toBe(false);
  });
});
