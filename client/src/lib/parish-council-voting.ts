import { useEffect, useState } from "react";

export const PARISH_COUNCIL_VOTING_DUE = new Date(
  "2026-12-23T23:59:59.999-07:00"
);

export const PARISH_COUNCIL_VOTING_EXPIRY = new Date(
  "2026-12-24T01:00:00-07:00"
);

export function isParishCouncilVotingOpen(now: Date = new Date()): boolean {
  return now < PARISH_COUNCIL_VOTING_EXPIRY;
}

export function useParishCouncilVotingOpen(): boolean {
  const [isOpen, setIsOpen] = useState(isParishCouncilVotingOpen);

  useEffect(() => {
    if (!isOpen) return;

    const timeout = window.setTimeout(() => {
      setIsOpen(isParishCouncilVotingOpen());
    }, Math.max(0, PARISH_COUNCIL_VOTING_EXPIRY.getTime() - Date.now()));

    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  return isOpen;
}
