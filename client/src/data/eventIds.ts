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

export function getCanonicalEventLandingPath(eventId: string): string | null {
  const canonicalId = canonicalizeEventId(eventId);
  if (
    canonicalId.startsWith("daily-mass") ||
    canonicalId.startsWith("sunday-mass-") ||
    canonicalId.startsWith("saturday-vigil-mass") ||
    canonicalId.startsWith("mass-saturday") ||
    canonicalId.startsWith("mass-sunday-")
  ) {
    return "/events/mass";
  }
  if (canonicalId.startsWith("holy-hour")) {
    return "/events/adoration&confession";
  }
  if (canonicalId.startsWith("daily-rosary")) {
    return "/events/rosary";
  }
  if (canonicalId.startsWith("pinochle-night")) {
    return "/events/pinochle";
  }
  if (canonicalId.startsWith("parish-office-closed")) {
    return "/events/parish-office-closed";
  }
  return null;
}
