export type EventGalleryCategory = "upcoming" | "recurring";

export type EventGalleryPoster = {
  title: string;
  mediaUrl: string;
  category: EventGalleryCategory;
  startsOn?: string;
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

function dateKey(value: string): string | null {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;

  const [, yearString, monthString, dayString] = match;
  const year = Number(yearString);
  const month = Number(monthString);
  const day = Number(dayString);
  const date = new Date(year, month - 1, day);
  const isValid =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  return isValid ? `${yearString}-${monthString}-${dayString}` : null;
}

function isValidPoster(poster: EventGalleryPoster): boolean {
  return Boolean(
    poster.title?.trim() &&
    poster.mediaUrl?.trim() &&
    (poster.category === "upcoming" || poster.category === "recurring") &&
    (poster.category === "recurring" || Boolean(poster.expiresOn)) &&
    (!poster.startsOn || dateKey(poster.startsOn)) &&
    (!poster.expiresOn || dateKey(poster.expiresOn))
  );
}

function expirySort(first: EventGalleryPoster, second: EventGalleryPoster): number {
  if (!first.expiresOn && !second.expiresOn) return 0;
  if (!first.expiresOn) return 1;
  if (!second.expiresOn) return -1;
  return dateKey(first.expiresOn)!.localeCompare(dateKey(second.expiresOn)!);
}

function archivedSort(
  first: EventGalleryPoster,
  second: EventGalleryPoster
): number {
  return dateKey(second.expiresOn!)!.localeCompare(dateKey(first.expiresOn!)!);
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
    .filter(poster => !poster.startsOn || dateKey(poster.startsOn)! <= todayKey)
    .filter(poster => !poster.expiresOn || dateKey(poster.expiresOn)! >= todayKey)
    .sort(expirySort);
}

export function getArchivedEventGalleryPosters(
  posters: readonly EventGalleryPoster[] | undefined,
  today = new Date()
): EventGalleryPoster[] {
  const todayKey = localDateKey(today);

  return (posters ?? [])
    .filter(poster => !poster.isHidden)
    .filter(isValidPoster)
    .filter(poster => Boolean(poster.expiresOn))
    .filter(poster => dateKey(poster.expiresOn!)! < todayKey)
    .sort(archivedSort);
}
