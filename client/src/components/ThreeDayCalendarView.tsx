import { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CalendarEvent } from "./eventfolders/types";
import { EVENT_COLORS } from "./eventfolders/types";

interface ThreeDayCalendarViewProps {
  getEventsForDay: (date: Date) => CalendarEvent[];
  onDayClick: (date: Date) => void;
  onEventClick: (event: React.MouseEvent, calendarEvent: CalendarEvent) => void;
  selectedDate: Date | null;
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

export function ThreeDayCalendarView({
  getEventsForDay,
  onDayClick,
  onEventClick,
  selectedDate,
  today,
}: ThreeDayCalendarViewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [weekStart] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - date.getDay());
    return date;
  });
  const [visibleDayIndex, setVisibleDayIndex] = useState(0);
  const days = useMemo(
    () =>
      Array.from({ length: 91 }, (_, index) => {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + index);
        return date;
      }),
    [weekStart]
  );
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

  const moveByThreeDays = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollBy({
        left: direction * scroller.clientWidth,
        behavior: "smooth",
      });
    }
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
          aria-label="Show previous three days"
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
          aria-label="Show next three days"
          className="rounded-full p-2 transition-colors hover:bg-white/10 disabled:opacity-40"
        >
          <ChevronRight className="size-5" />
        </button>
      </header>

      <div
        ref={scrollerRef}
        onScroll={event => {
          const { clientWidth, scrollLeft } = event.currentTarget;
          const dayWidth = clientWidth / 3;
          setVisibleDayIndex(
            Math.min(
              days.length - 3,
              Math.max(0, Math.round(scrollLeft / dayWidth))
            )
          );
        }}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {days.map(date => {
          const events = getEventsForDay(date);
          const selected = isSameDay(selectedDate, date);
          const isToday = isSameDay(today, date);
          const isPast =
            new Date(date.getFullYear(), date.getMonth(), date.getDate()) <
            new Date(today.getFullYear(), today.getMonth(), today.getDate());

          return (
            <div
              key={date.toISOString()}
              className={`min-w-0 flex-[0_0_33.333333%] snap-start border-r border-primary/15 ${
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
                        onClick={clickEvent => onEventClick(clickEvent, event)}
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
    </section>
  );
}
