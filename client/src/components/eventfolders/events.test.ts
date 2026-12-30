import { describe, expect, it } from "vitest";
import {
  compareCalendarEventsChronologically,
  generateRecurringEventsForMonth,
  recurringEventForDate,
  recurringEventsForDate,
  staticEvents,
} from "./events";
import type { CalendarEvent } from "./types";

const recurringRule = {
  id: "weekday-mass",
  title: "Daily Mass",
  time: "7:30 AM",
  location: "Main Sanctuary",
  categories: [{ category: "sacramental" }],
  description: "Weekday Mass.",
};

describe("compareCalendarEventsChronologically", () => {
  it("sorts events by their actual date and time", () => {
    const event = (id: string, title: string, time: string): CalendarEvent => ({
      id,
      title,
      time,
      date: new Date(`2027-01-02T${time}`),
      location: "",
      categories: ["sacramental"],
    });

    const events = [
      event("mass", "Daily Mass", "08:00:00"),
      event("holy-hour", "Holy Hour", "07:00:00"),
    ];

    expect(events.sort(compareCalendarEventsChronologically).map(({ title }) => title))
      .toEqual(["Holy Hour", "Daily Mass"]);
  });
});

describe("recurringEventForDate", () => {
  it("preserves a custom landing page URL from an occurrence override", () => {
    const event = recurringEventForDate(
      {
        id: "knights-special-events",
        title: "Knights Special Events",
        time: "6:30pm",
        location: "Main Hall",
      },
      "2027-01-17",
      {
        action: "override",
        title: "KoC Potluck Christmas Party",
        landingPageUrl: "/knights-of-columbus",
      }
    );

    expect(event?.landingPageUrl).toBe("/knights-of-columbus");
  });

  it("applies only the date-specific details and inherits the rest", () => {
    const event = recurringEventForDate(recurringRule, "2026-11-13", {
      date: "2026-11-13",
      action: "override",
      location: "Chapel",
    });

    expect(event).toMatchObject({
      title: "Daily Mass",
      time: "7:30 AM",
      location: "Chapel",
    });
  });

  it("creates a cancellation notice and allows a custom title such as No Mass", () => {
    const event = recurringEventForDate(recurringRule, "2026-11-13", {
      date: "2026-11-13",
      action: "cancelled",
      title: "No Mass",
    });

    expect(event).toMatchObject({
      title: "No Mass",
      time: "7:30 AM",
      location: "Main Sanctuary",
    });
  });

  it("uses a default cancellation title when none is provided", () => {
    const event = recurringEventForDate(recurringRule, "2026-11-13", {
      date: "2026-11-13",
      action: "cancelled",
    });

    expect(event?.title).toBe("Canceled");
  });

  it("removes a date-specific occurrence", () => {
    expect(
      recurringEventForDate(recurringRule, "2026-11-13", {
        date: "2026-11-13",
        action: "skip",
      })
    ).toBeNull();
  });
});

describe("recurringEventsForDate", () => {
  it("generates separate weekday and Saturday schedules for one event", () => {
    const rule = {
      ...recurringRule,
      schedule: {
        startDate: "2026-11-01",
        recurrenceType: "weekly",
        daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      },
      additionalSchedules: [
        {
          time: "8:00 AM",
          schedule: {
            startDate: "2026-11-01",
            recurrenceType: "weekly",
            daysOfWeek: ["Saturday"],
          },
        },
      ],
    };

    expect(
      recurringEventsForDate(rule, "2026-11-14").map(event => ({
        title: event.title,
        time: event.time,
        id: event.id,
      }))
    ).toEqual([
      {
        title: "Daily Mass",
        time: "8:00 AM",
        id: "weekday-mass-schedule-1-2026-11-14",
      },
    ]);

    expect(
      recurringEventsForDate(rule, "2026-11-13").map(event => event.time)
    ).toEqual(["7:30 AM"]);
  });

  it("adds a one-time occurrence on a date outside the recurring pattern", () => {
    const rule = {
      ...recurringRule,
      schedule: {
        startDate: "2026-11-01",
        recurrenceType: "weekly",
        daysOfWeek: ["Friday"],
        occurrenceOverrides: [
          {
            date: "2026-11-18",
            action: "override",
            time: "10:00 AM",
          },
        ],
      },
    };

    expect(
      recurringEventsForDate(rule, "2026-11-18").map(event => ({
        title: event.title,
        time: event.time,
      }))
    ).toEqual([{ title: "Daily Mass", time: "10:00 AM" }]);
  });

  it("defaults a monthly recurrence to the selected weekday in the first week", () => {
    const rule = {
      ...recurringRule,
      schedule: {
        startDate: "2026-11-01",
        recurrenceType: "monthly",
        dayOfWeek: "Friday",
      },
    };

    expect(recurringEventsForDate(rule, "2026-11-06")).toHaveLength(1);
    expect(recurringEventsForDate(rule, "2026-11-13")).toHaveLength(0);
  });
});

describe("generateRecurringEventsForMonth", () => {
  it("uses the correctly spelled Wednesday Family Faith Formation event URL", () => {
    const events = generateRecurringEventsForMonth(9, 2026);

    expect(
      events.some(event => event.id === "wednesday-faith-formation-2026-10-21")
    ).toBe(true);
  });

  it("generates CMS weekday Mass and Rosary once per selected day", () => {
    const events = generateRecurringEventsForMonth(10, 2026);
    const dailyMasses = events.filter(
      event => event.title === "Daily Mass" && event.time === "7:30 AM"
    );
    const dailyRosaries = events.filter(event => event.title === "Daily Rosary");

    expect(dailyMasses).toHaveLength(10);
    expect(events.filter(event => event.title === "No Daily Mass")).toHaveLength(1);
    expect(dailyMasses.every(event => event.time === "7:30 AM")).toBe(true);
    expect(
      dailyMasses.every(event => [1, 2, 3, 4, 5].includes(event.date.getDay()))
    ).toBe(true);
    expect(dailyRosaries).toHaveLength(18);
    expect(dailyRosaries.every(event => event.time === "7:00 AM")).toBe(true);
  });

  it("generates the CMS weekend Masses, Family Rosary, and Holy Hour", () => {
    const events = generateRecurringEventsForMonth(10, 2026);

    expect(
      events.filter(event => event.title === "Saturday Vigil Mass | 4:30pm")
    ).toHaveLength(3);
    expect(
      events.filter(event => event.title === "Sunday Mass | 9am")
    ).toHaveLength(3);
    expect(
      events.filter(event => event.title === "Sunday Mass | 5:30pm")
    ).toHaveLength(3);
    expect(events.filter(event => event.title === "Family Rosary")).toHaveLength(3);
    const holyHours = events.filter(event => event.title === "Holy Hour");
    expect(holyHours).toHaveLength(6);
    expect(holyHours.filter(event => event.date.getDay() === 5)).toHaveLength(3);
    expect(holyHours.filter(event => event.date.getDay() === 6)).toHaveLength(3);
  });

  it("uses time-suffixed titles for Christmas and solemnity Masses", () => {
    const decemberEvents = generateRecurringEventsForMonth(11, 2026);
    const januaryEvents = generateRecurringEventsForMonth(0, 2027);

    expect(decemberEvents.map(event => event.title)).toEqual(
      expect.arrayContaining([
        "Immaculate Conception Mass | 7:30am",
        "NO 7:30 AM MASS",
        "Christmas Mass | 9am",
      ])
    );
    expect(staticEvents.map(event => event.title)).toEqual(
      expect.arrayContaining([
        "Christmas Eve Mass | 4pm",
        "Christmas Eve Mass | 9pm",
        "Immaculate Conception Mass | 7pm",
        "Solemnity of Mary Mass | 5:30pm",
        "Solemnity of Mary Mass | 8:30am",
      ])
    );
  });

  it("uses 4:30 PM Sunday Mass from December 13 through May 2", () => {
    const decemberEvents = generateRecurringEventsForMonth(11, 2026);
    const decemberEveningMasses = decemberEvents.filter(event =>
      ["Sunday Mass | 5:30pm", "Sunday Mass | 4:30pm"].includes(event.title)
    );

    expect(
      decemberEveningMasses
        .filter(event => event.title === "Sunday Mass | 5:30pm")
        .map(event => event.date.getDate())
    ).toEqual([6]);
    expect(
      decemberEveningMasses
        .filter(event => event.title === "Sunday Mass | 4:30pm")
        .map(event => event.date.getDate())
    ).toEqual([13, 20, 27]);

    const mayEvents = generateRecurringEventsForMonth(4, 2027);
    expect(
      mayEvents
        .filter(event => event.title === "Sunday Mass | 4:30pm")
        .map(event => event.date.getDate())
    ).toEqual([2]);
    expect(
      mayEvents
        .filter(event => event.title === "Sunday Mass | 5:30pm")
        .map(event => event.date.getDate())
    ).toEqual([9, 16, 23, 30]);
  });

  it("continues to honor existing single-weekday CMS rules", () => {
    const events = generateRecurringEventsForMonth(10, 2026);
    const wednesdayFormation = events.filter(
      event => event.title === "Wednesday Family Faith Formation"
    );

    expect(wednesdayFormation.length).toBeGreaterThan(0);
    expect(wednesdayFormation.every(event => event.date.getDay() === 3)).toBe(true);
  });
});
