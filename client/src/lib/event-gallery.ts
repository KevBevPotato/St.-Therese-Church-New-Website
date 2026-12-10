export type EventGalleryCategory = "upcoming" | "recurring";

export type EventGalleryPoster = {
  title: string;
  mediaUrl: string;
  category: EventGalleryCategory;
  expiresOn?: string;
  description?: string;
  isHidden?: boolean;
};

export type EventGalleryData = {
  title: string;
  description: string;
  posters: EventGalleryPoster[];
};

function localDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function isValidPoster(poster: EventGalleryPoster): boolean {
  return Boolean(
    poster.title?.trim() &&
    poster.mediaUrl?.trim() &&
    (poster.category === "upcoming" || poster.category === "recurring") &&
    (poster.category === "recurring" || Boolean(poster.expiresOn)) &&
    (!poster.expiresOn || isValidDate(poster.expiresOn))
  );
}

function expirySort(first: EventGalleryPoster, second: EventGalleryPoster): number {
  if (!first.expiresOn && !second.expiresOn) return 0;
  if (!first.expiresOn) return 1;
  if (!second.expiresOn) return -1;
  return first.expiresOn.localeCompare(second.expiresOn);
}

export function getEventGalleryPosters(
  posters: readonly EventGalleryPoster[] | undefined,
  category: EventGalleryCategory,
  today = new Date()
): EventGalleryPoster[] {
  const todayKey = localDateKey(today);

  return (posters ?? [])
    .filter(poster => !poster.isHidden)
    .filter(isValidPoster)
    .filter(poster => poster.category === category)
    .filter(poster => !poster.expiresOn || poster.expiresOn >= todayKey)
    .sort(expirySort);
}
