export function canonicalizeEventId(eventId: string): string {
  return eventId.replace(
    /^wednesday-faith-formatioin(?=-|$)/,
    "wednesday-faith-formation"
  );
}

export function getEventDetailPath(eventId: string): string {
  const canonicalId = canonicalizeEventId(eventId);
  if (
    canonicalId.startsWith("adoration-confession") ||
    canonicalId.startsWith("first-fridays-adoration")
  ) {
    return "/events/adoration&confession";
  }
  return `/events/${canonicalId}`;
}

export function getEventLink(event: {
  id: string;
  linkedOpportunityId?: string;
  landingPageUrl?: string;
}): string {
  if (event.landingPageUrl?.trim()) return event.landingPageUrl.trim();
  if (event.linkedOpportunityId) return `/${event.linkedOpportunityId}`;
  return getEventDetailPath(event.id);
}
