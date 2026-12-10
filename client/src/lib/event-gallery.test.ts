import { describe, expect, it } from "vitest";
import {
  getArchivedEventGalleryPosters,
  getEventGalleryPosters,
  type EventGalleryPoster,
} from "./event-gallery";

const posters: EventGalleryPoster[] = [
  {
    title: "Farther away",
    mediaUrl: "/farther.jpg",
    category: "upcoming",
    startsOn: "2026-12-01",
    expiresOn: "2026-12-31",
  },
  {
    title: "Soonest",
    mediaUrl: "/soonest.png",
    category: "upcoming",
    startsOn: "2026-12-10",
    expiresOn: "2026-12-12",
  },
  {
    title: "Perpetual",
    mediaUrl: "/perpetual.pdf",
    category: "recurring",
  },
  {
    title: "Limited series",
    mediaUrl: "/series.jpg",
    category: "recurring",
    expiresOn: "2027-01-15",
  },
  {
    title: "Completed event",
    mediaUrl: "/completed.jpg",
    category: "upcoming",
    expiresOn: "2026-12-09",
  },
  {
    title: "Completed recurring event",
    mediaUrl: "/completed-series.jpg",
    category: "recurring",
    expiresOn: "2026-11-30",
  },
];

describe("event gallery", () => {
  it("sorts upcoming posters by expiration with the furthest date last", () => {
    expect(
      getEventGalleryPosters(posters, "upcoming", new Date(2026, 11, 10)).map(
        poster => poster.title
      )
    ).toEqual(["Soonest", "Farther away"]);
  });

  it("includes perpetual and limited recurring posters", () => {
    expect(
      getEventGalleryPosters(posters, "recurring", new Date(2026, 11, 10)).map(
        poster => poster.title
      )
    ).toEqual(["Limited series", "Perpetual"]);
  });

  it("hides expired and invalid posters", () => {
    expect(
      getEventGalleryPosters(
        [
          ...posters,
          {
            title: "Expired",
            mediaUrl: "/expired.jpg",
            category: "upcoming",
            expiresOn: "2026-12-09",
          },
          {
            title: "Invalid date",
            mediaUrl: "/invalid.jpg",
            category: "upcoming",
            expiresOn: "2026-02-30",
          },
          {
            title: "Upcoming without expiration",
            mediaUrl: "/no-expiration.jpg",
            category: "upcoming",
          },
        ],
        "upcoming",
        new Date(2026, 11, 10)
      ).map(poster => poster.title)
    ).toEqual(["Soonest", "Farther away", "Upcoming without expiration"]);
  });

  it("does not show posters before their start date", () => {
    expect(
      getEventGalleryPosters(
        [
          {
            title: "Future",
            mediaUrl: "/future.jpg",
            category: "upcoming",
            startsOn: "2026-12-11",
            expiresOn: "2026-12-20",
          },
          ...posters,
        ],
        "upcoming",
        new Date(2026, 11, 10)
      ).map(poster => poster.title)
    ).toEqual(["Soonest", "Farther away"]);
  });

  it("moves every expired poster into the archive, newest first", () => {
    expect(
      getArchivedEventGalleryPosters(posters, new Date(2026, 11, 10)).map(
        poster => poster.title
      )
    ).toEqual(["Completed event", "Completed recurring event"]);
  });
});
