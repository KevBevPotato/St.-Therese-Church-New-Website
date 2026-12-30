import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Filter } from "lucide-react";
import type { CalendarEvent, EventCategory } from "./eventfolders/types";
import { EVENT_COLORS } from "./eventfolders/types";

interface ThreeDayCalendarViewProps {
  getEventsForDay: (date: Date) => CalendarEvent[];
  jumpDate: Date | null;
  onDayClick: (date: Date) => void;
  onDatePick: (date: Date) => void;
  onEventClick: (event: React.MouseEvent, calendarEvent: CalendarEvent) => void;
  showOnlyThreeDays: boolean;
  selectedDate: Date | null;
  selectedTypes: Set<EventCategory>;
  setSelectedTypes: (types: Set<EventCategory>) => void;
  today: Date;
}

function isSameDay(first: Date | null, second: Date): boolean {
  return Boolean(
    first &&
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

function formatDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function ThreeDayCalendarView({
  getEventsForDay,
  jumpDate,
  onDayClick,
  onDatePick,
  onEventClick,
  showOnlyThreeDays,
  selectedDate,
  selectedTypes,
  setSelectedTypes,
  today,
}: ThreeDayCalendarViewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [rangeStart, setRangeStart] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - date.getDay());
    return date;
  });
  const [visibleDayIndex, setVisibleDayIndex] = useState(0);
  const days = useMemo(
    () =>
      Array.from({ length: 90 }, (_, index) => {
        const date = new Date(rangeStart);
        date.setDate(rangeStart.getDate() + index);
        return date;
      }),
    [rangeStart]
  );
  const dayGroups = useMemo(
    () =>
      Array.from({ length: Math.ceil(days.length / 3) }, (_, index) =>
        days.slice(index * 3, index * 3 + 3)
      ),
    [days]
  );
  const visibleDayGroups = showOnlyThreeDays
    ? dayGroups.slice(visibleDayIndex / 3, visibleDayIndex / 3 + 1)
    : dayGroups;
  const firstVisibleDay = days[visibleDayIndex] ?? days[0];
  const lastVisibleDay = days[Math.min(visibleDayIndex + 2, days.length - 1)];
  const dateRange = `${firstVisibleDay.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })} – ${lastVisibleDay.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    if (showOnlyThreeDays) {
      scroller.scrollTop = 0;
      return;
    }

    const visibleGroup = scroller.querySelector<HTMLElement>(
      `[data-day-group-index="${visibleDayIndex / 3}"]`
    );
    if (visibleGroup) scroller.scrollTop = visibleGroup.offsetTop;
  }, [rangeStart, showOnlyThreeDays]);

  const moveByThreeDays = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const nextDayIndex = visibleDayIndex + direction * 3;
    if (nextDayIndex < 0 || nextDayIndex > days.length - 3) return;

    setVisibleDayIndex(nextDayIndex);
    if (showOnlyThreeDays) return;

    const nextGroup = scroller.querySelector<HTMLElement>(
      `[data-day-group-index="${nextDayIndex / 3}"]`
    );
    if (nextGroup) {
      scroller.scrollTo({ top: nextGroup.offsetTop, behavior: "smooth" });
    }
  };

  const jumpToDate = (date: Date) => {
    const normalizedDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
    setRangeStart(normalizedDate);
    setVisibleDayIndex(0);

    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollTo({ top: 0, behavior: "smooth" });
    }

    onDatePick(normalizedDate);
  };

  const handleDatePick = (value: string) => {
    if (!value) return;

    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return;

    jumpToDate(date);
  };

  useEffect(() => {
    if (!jumpDate) return;

    const normalizedDate = new Date(
      jumpDate.getFullYear(),
      jumpDate.getMonth(),
      jumpDate.getDate()
    );
    setRangeStart(normalizedDate);
    setVisibleDayIndex(0);
    scrollerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [jumpDate]);

  const toggleEventType = (category: EventCategory) => {
    const next = new Set(selectedTypes);
    if (next.has(category)) next.delete(category);
    else next.add(category);
    setSelectedTypes(next);
  };

  return (
    <section
      className="overflow-hidden rounded-2xl border-2 border-primary/30 bg-white shadow-sm"
      aria-label="Three-day parish calendar"
    >
      <header className="flex items-center justify-between gap-2 bg-primary px-2 py-3 text-white">
        <button
          type="button"
          onClick={() => moveByThreeDays(-1)}
          disabled={visibleDayIndex === 0}
          aria-label="Show previous three-day group"
          className="rounded-full p-2 transition-colors hover:bg-white/10 disabled:opacity-40"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="min-w-0 text-center">
          <h3 className="font-serif text-lg font-bold">Parish Calendar</h3>
          <p className="text-xs font-semibold text-white/75">{dateRange}</p>
        </div>
        <button
          type="button"
          onClick={() => moveByThreeDays(1)}
          disabled={visibleDayIndex >= days.length - 3}
          aria-label="Show next three-day group"
          className="rounded-full p-2 transition-colors hover:bg-white/10 disabled:opacity-40"
        >
          <ChevronRight className="size-5" />
        </button>
      </header>

      <div className="space-y-3 border-b border-primary/15 bg-gray-50/70 p-3">
        <label className="flex items-center gap-2 text-xs font-semibold text-primary">
          <CalendarDays className="size-4" aria-hidden="true" />
          <span>Jump to date</span>
          <input
            type="date"
            value={formatDateInputValue(firstVisibleDay)}
            onChange={event => handleDatePick(event.target.value)}
            aria-label="Jump to date"
            className="ml-auto min-w-0 rounded-md border border-primary/20 bg-white px-2 py-1.5 text-sm text-foreground"
          />
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-primary/60">
            <Filter className="size-3" aria-hidden="true" />
            Filter
          </span>
          {(
            Object.entries(EVENT_COLORS) as [
              EventCategory,
              (typeof EVENT_COLORS)[EventCategory],
            ][]
          ).map(([category, colors]) => (
            <button
              key={category}
              type="button"
              onClick={() => toggleEventType(category)}
              aria-pressed={selectedTypes.has(category)}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold transition-colors ${
                selectedTypes.has(category)
                  ? `${colors.bg} ${colors.border} ${colors.labelColor}`
                  : "border-gray-200 bg-white text-gray-400 opacity-70"
              }`}
            >
              <span className={`size-1.5 rounded-full ${colors.dot}`} />
              {colors.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              setSelectedTypes(
                new Set(Object.keys(EVENT_COLORS) as EventCategory[])
              )
            }
            className="px-1 text-[9px] font-black uppercase text-primary hover:underline"
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setSelectedTypes(new Set())}
            className="px-1 text-[9px] font-black uppercase text-muted-foreground hover:underline"
          >
            None
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        role="region"
        aria-label="Upcoming calendar dates"
        tabIndex={showOnlyThreeDays ? undefined : 0}
        onScroll={event => {
          const scroller = event.currentTarget;
          if (showOnlyThreeDays) return;

          if (
            scroller.scrollTop + scroller.clientHeight >=
            scroller.scrollHeight - 1
          ) {
            setVisibleDayIndex(days.length - 3);
            return;
          }

          const groups = Array.from(
            scroller.querySelectorAll<HTMLElement>("[data-day-group-index]")
          );
          const nearestGroup = groups.reduce(
            (nearest, group, index) =>
              Math.abs(group.offsetTop - scroller.scrollTop) <
              Math.abs(groups[nearest].offsetTop - scroller.scrollTop)
                ? index
                : nearest,
            0
          );
          setVisibleDayIndex(nearestGroup * 3);
        }}
        className={`relative ${
          showOnlyThreeDays
            ? "overflow-visible"
            : "max-h-[70vh] snap-y snap-proximity overflow-y-auto scroll-smooth [scrollbar-width:thin]"
        }`}
      >
        {visibleDayGroups.map((group, groupIndex) => (
          <div
            key={group[0].toISOString()}
            data-day-group-index={
              showOnlyThreeDays ? visibleDayIndex / 3 : groupIndex
            }
            className={`grid grid-cols-3 ${
              showOnlyThreeDays ? "" : "snap-start"
            }`}
          >
            {group.map(date => {
              const events = getEventsForDay(date);
              const selected = isSameDay(selectedDate, date);
              const isToday = isSameDay(today, date);
              const isPast =
                new Date(date.getFullYear(), date.getMonth(), date.getDate()) <
                new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  today.getDate()
                );

              return (
                <div
                  key={date.toISOString()}
                  className={`min-w-0 border-r border-b border-primary/15 ${
                    selected ? "bg-accent/5" : "bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onDayClick(date)}
                    aria-pressed={selected}
                    className={`w-full border-b border-primary/15 px-1 py-3 text-center ${
                      isToday ? "bg-primary/5" : ""
                    }`}
                  >
                    <span className="block text-[10px] font-black uppercase tracking-wide text-primary/55">
                      {date.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                    <span
                      className={`mt-0.5 block font-serif text-xl font-bold ${
                        isToday ? "text-accent" : "text-primary"
                      }`}
                    >
                      {date.getDate()}
                    </span>
                  </button>
                  <div className="min-h-32 space-y-1.5 p-1.5">
                    {events.length > 0 ? (
                      events.map(event => {
                        const colors =
                          EVENT_COLORS[event.categories[0]] ??
                          EVENT_COLORS.parishEvents;
                        return (
                          <button
                            key={event.id}
                            type="button"
                            onClick={clickEvent =>
                              onEventClick(clickEvent, event)
                            }
                            className={`w-full rounded-md border-l-2 px-1.5 py-1 text-left ${colors.bg} ${colors.border} ${colors.labelColor} ${
                              isPast ? "opacity-50" : ""
                            }`}
                            title={`${event.time}: ${event.title}`}
                          >
                            <span className="block text-[9px] font-bold leading-tight">
                              {event.time}
                            </span>
                            <span className="mt-0.5 block break-words text-[10px] font-semibold leading-tight">
                              {event.title}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <p className="pt-2 text-center text-[10px] text-muted-foreground">
                        No events
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
