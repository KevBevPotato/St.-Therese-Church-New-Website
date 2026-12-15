import { useEffect, useState } from "react";

export const PARISH_COUNCIL_VOTING_DEADLINE = new Date(
  "2026-12-21T00:00:00-07:00"
);

export function isParishCouncilVotingOpen(now: Date = new Date()): boolean {
  return now < PARISH_COUNCIL_VOTING_DEADLINE;
}

export function useParishCouncilVotingOpen(): boolean {
  const [isOpen, setIsOpen] = useState(isParishCouncilVotingOpen);

  useEffect(() => {
    if (!isOpen) return;

    const timeout = window.setTimeout(() => {
      setIsOpen(isParishCouncilVotingOpen());
    }, Math.max(0, PARISH_COUNCIL_VOTING_DEADLINE.getTime() - Date.now()));

    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  return isOpen;
}
