import { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, ExternalLink, MapPin, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import CmsMarkdown from '@/components/CmsMarkdown';
import { Card } from '@/components/ui/card';
import { useLocation, useSearch, Link } from 'wouter';
import Header from '@/components/Header';

import { CalendarEvent, EventCategory } from './eventfolders/types';
import { staticEvents, generateRecurringEventsForMonth, ExtendedTimeFilter, EVENT_COLORS, compareCalendarEventsChronologically } from './eventfolders/events';
import { EventCategoryPill } from './event-components';
import { CalendarView } from './CalendarView';
import { ThreeDayCalendarView } from './ThreeDayCalendarView';
import { EventsListView } from './EventsListView';
import type { MonthlyCalendarPdf } from '@/lib/monthly-calendar-pdfs';
import { getEventLink } from '@/data/eventIds';

type UpcomingEventsCalendarProps = {
  homeView?: boolean;
  monthlyCalendarArchiveButton?: {
    url: string;
    label: string;
  };
  monthlyCalendarPdfs?: MonthlyCalendarPdf[];
  params?: Record<number, string | undefined>;
};

export default function UpcomingEventsCalendar(props: UpcomingEventsCalendarProps) {
  const homeView = props.homeView === true;
  const [location, navigate] = useLocation();
  const search = useSearch();
  const calendarViewRequested = new URLSearchParams(search).get('view') === 'calendar';
  const showStandaloneCalendarHeader = calendarViewRequested && !homeView;
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTypes, setSelectedTypes] = useState<Set<EventCategory>>(
    new Set(
      (Object.keys(EVENT_COLORS) as EventCategory[]).filter(
        (category) => category !== 'sacramental'
      )
    )
  );
  const [hideUpcomingEventCards, setHideUpcomingEventCards] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [calendarJumpDate, setCalendarJumpDate] = useState<Date | null>(null);
  const [highlightedEventId, setHighlightedEventId] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState<ExtendedTimeFilter>('all');
  const [eventSearchQuery, setEventSearchQuery] = useState('');
  const [calendarSearchFilter, setCalendarSearchFilter] = useState<
    'no-expired' | 'newest-to-oldest' | 'oldest-to-newest'
  >('no-expired');
  const [mobileCalendarView, setMobileCalendarView] = useState<
    'scroll' | 'three-day-only'
  >('scroll');

  const eventDetailId = location.startsWith('/events/') ? location.split('/events/')[1] : null;

  // 1. MERGE ALL DATA SOURCES
  const allEvents = useMemo(() => {
    const events = [...staticEvents];
    const startMonth = currentDate.getMonth();
    const startYear = currentDate.getFullYear();
    for (let i = -1; i <= 12; i++) {
      const d = new Date(startYear, startMonth + i, 1);
      events.push(...generateRecurringEventsForMonth(d.getMonth(), d.getFullYear()));
    }
    return events;
  }, [currentDate]);

  const calendarSearchResults = useMemo(() => {
    const query = eventSearchQuery.trim().toLowerCase();
    if (query.length < 2) return [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return allEvents
      .filter(event =>
        `${event.title} ${event.description ?? ''} ${event.location}`
          .toLowerCase()
          .includes(query)
      )
      .filter(event => {
        if (calendarSearchFilter !== 'no-expired') return true;

        const eventDate = new Date(
          event.date.getFullYear(),
          event.date.getMonth(),
          event.date.getDate()
        );
        return eventDate.getTime() >= today.getTime();
      })
      .sort((first, second) => {
        const order = compareCalendarEventsChronologically(first, second);
        return calendarSearchFilter === 'newest-to-oldest' ? -order : order;
      })
      .slice(0, 6);
  }, [allEvents, calendarSearchFilter, eventSearchQuery]);

  const filteredEvents = useMemo(() => {
    return allEvents.filter((event) => event.categories.some((cat) => selectedTypes.has(cat)));
  }, [allEvents, selectedTypes]);

  // 2. SYNC LOGIC: The "Start Date" calculation
  const sortedUpcomingEvents = useMemo(() => {
    const today = new Date(); 
    today.setHours(0, 0, 0, 0);
    
    // Always maintain strict chronological order first
    let list = [...filteredEvents].sort(compareCalendarEventsChronologically);

    const anchorDate = selectedDate;

    if (anchorDate) {
      const anchorDayTime = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate()).getTime();
      list = list.filter(event => {
        const eventDayTime = new Date(event.date.getFullYear(), event.date.getMonth(), event.date.getDate()).getTime();
        return eventDayTime >= anchorDayTime;
      });
      list.sort((firstEvent, secondEvent) => {
        const firstEventDayTime = new Date(firstEvent.date.getFullYear(), firstEvent.date.getMonth(), firstEvent.date.getDate()).getTime();
        const secondEventDayTime = new Date(secondEvent.date.getFullYear(), secondEvent.date.getMonth(), secondEvent.date.getDate()).getTime();
        const firstIsAnchor = firstEventDayTime === anchorDayTime;
        const secondIsAnchor = secondEventDayTime === anchorDayTime;

        if (firstIsAnchor !== secondIsAnchor) {
          return firstIsAnchor ? -1 : 1;
        }

        return firstEvent.date.getTime() - secondEvent.date.getTime();
      });
    } else {
      // Standard view: Only show events today and in the future
      list = list.filter(e => {
        const eDate = new Date(e.date);
        eDate.setHours(0,0,0,0);
        return eDate.getTime() >= today.getTime();
      });

      // Apply additional time filters if active (This Week, etc)
      if (timeFilter === 'thisWeek') {
        const weekEnd = new Date(today);
        weekEnd.setDate(today.getDate() + 7);
        list = list.filter(e => new Date(e.date).getTime() <= weekEnd.getTime());
      }
      if (timeFilter === 'calendarMonth') {
        list = list.filter(e => e.date.getFullYear() === currentDate.getFullYear() && e.date.getMonth() === currentDate.getMonth());
      }
    }

    const query = eventSearchQuery.trim().toLowerCase();
    if (query) {
      list = list.filter(event => event.title.toLowerCase().includes(query));
    }

    return list;
  }, [filteredEvents, timeFilter, currentDate, eventSearchQuery, selectedDate]);

  const getEventsForDay = (date: Date) => filteredEvents
    .filter((event) => {
      const eventDate = new Date(event.date);
      return eventDate.getDate() === date.getDate()
        && eventDate.getMonth() === date.getMonth()
        && eventDate.getFullYear() === date.getFullYear();
    })
    .sort(compareCalendarEventsChronologically);

  const handleDayClick = (day: Date) => {
    const normalizedDay = new Date(day);
    normalizedDay.setHours(0, 0, 0, 0);

    setSelectedDate((currentSelectedDate) => {
      if (currentSelectedDate && currentSelectedDate.getTime() === normalizedDay.getTime()) {
        return null;
      }

      return normalizedDay;
    });
  };

  const handleEventClick = (e: React.MouseEvent, event: CalendarEvent) => {
    e.stopPropagation(); 
    const eventLink = getEventLink(event);
    if (/^https?:\/\//i.test(eventLink)) window.location.assign(eventLink);
    else navigate(eventLink);
  };

  const handleCalendarSearchResult = (event: CalendarEvent) => {
    const date = new Date(
      event.date.getFullYear(),
      event.date.getMonth(),
      event.date.getDate()
    );
    const nextSelectedTypes = new Set(selectedTypes);
    event.categories.forEach(category => nextSelectedTypes.add(category));
    setSelectedTypes(nextSelectedTypes);
    setCurrentDate(new Date(date.getFullYear(), date.getMonth(), 1));
    setSelectedDate(date);
    setCalendarJumpDate(date);
    setEventSearchQuery('');
  };

  const resetFilters = () => { 
    setCurrentDate(new Date()); 
    setTimeFilter('all'); 
    setSelectedDate(null);
    setEventSearchQuery('');
  };

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const monthDays = Array.from({ length: daysInMonth(currentDate) }, (_, i) => new Date(currentDate.getFullYear(), currentDate.getMonth(), i + 1));
  const emptyDaysBefore = Array.from({ length: firstDayOfMonth(currentDate) }, (_, i) => i);

  if (eventDetailId) {
    const event = allEvents.find((e) => e.id === eventDetailId);
    if (!event) return <div className="p-8 min-h-screen bg-[#fbfaf6] pt-[100px] text-center"><p className="text-xl font-bold text-primary mb-4">Event not found.</p><Link href="/events"><Button variant="outline">Back to All Events</Button></Link></div>;
    return (
      <div className="min-h-screen bg-[#fbfaf6] pt-[69px]">
        <div className="container mx-auto px-4 py-12">
          <Link href="/events"><Button variant="ghost" className="mb-8 text-primary hover:text-accent-foreground font-bold uppercase tracking-widest text-xs"><ChevronLeft className="mr-2" /> Back to All Events</Button></Link>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-8">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {event.categories.map((cat: EventCategory) => (<EventCategoryPill key={cat} category={cat} />))}
                </div>
                <h1 className="font-serif text-5xl font-bold text-primary leading-tight">{event.title}</h1>
              </div>
              <Card className="p-8 border-none shadow-xl bg-white rounded-3xl">
                <h2 className="font-serif text-2xl font-bold text-primary mb-4">About this Event</h2>
                <CmsMarkdown className="text-lg text-muted-foreground">
                  {event.description || event.about || 'No additional information available.'}
                </CmsMarkdown>
                {event.signupLink && (<Button className="mt-8 bg-accent hover:bg-accent/90 text-white px-8 py-6 font-bold uppercase tracking-widest w-full sm:w-auto" asChild><a href={event.signupLink} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 size-5" /> Register / More Info</a></Button>)}
              </Card>
            </div>
            <div className="space-y-6">
              <Card className="p-8 border-none shadow-lg bg-primary text-white rounded-[2rem]">
                <h3 className="font-serif text-2xl font-bold mb-6">Event Details</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4"><CalendarIcon className="size-6 text-accent shrink-0" /><div><p className="text-[10px] font-black uppercase tracking-widest text-white/40">Date</p><p className="font-bold">{event.date.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p></div></div>
                  <div className="flex items-start gap-4"><Clock className="size-6 text-accent shrink-0" /><div><p className="text-[10px] font-black uppercase tracking-widest text-white/40">Time</p><p className="font-bold">{event.time}</p></div></div>
                  <div className="flex items-start gap-4"><MapPin className="size-6 text-accent shrink-0" /><div><p className="text-[10px] font-black uppercase tracking-widest text-white/40">Location</p><p className="font-bold">{event.location}</p></div></div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-[#fbfaf6] ${
        showStandaloneCalendarHeader ? '' : 'py-10 lg:py-16'
      }`}
    >
      {showStandaloneCalendarHeader && (
        <>
          <Header />
          <div className="pt-[var(--header-height)]" />
        </>
      )}
      <div
        className={`container mx-auto px-4 ${
          showStandaloneCalendarHeader ? 'py-10 lg:py-16' : ''
        }`}
      >
        <div className="mb-8 text-center lg:text-left">
          {showStandaloneCalendarHeader && (
            <Link
              href="/"
              className="mb-6 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary transition-colors hover:text-accent"
            >
              <ChevronLeft size={16} aria-hidden="true" /> Back to Home
            </Link>
          )}
          <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-primary">Parish Calendar</h2>
            <Button asChild size="lg" className="bg-primary font-bold text-white shadow-lg hover:bg-primary/90">
              <Link href="/event-gallery">
                Event Flyers
              </Link>
            </Button>
            {props.monthlyCalendarArchiveButton && (
              <Button asChild size="lg" className="bg-accent font-bold text-white shadow-lg hover:bg-accent/90">
                <a
                  href={props.monthlyCalendarArchiveButton.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {props.monthlyCalendarArchiveButton.label}
                </a>
              </Button>
            )}
            {props.monthlyCalendarPdfs?.map((pdf, index) => (
              <Button
                key={`${pdf.pdfUrl}-${index}`}
                asChild
                size="lg"
                className="bg-accent font-bold text-white shadow-lg hover:bg-accent/90"
              >
                <a href={pdf.pdfUrl} target="_blank" rel="noopener noreferrer">
                  {pdf.label}
                </a>
              </Button>
            ))}
          </div>
          <p className="mt-2 text-muted-foreground text-sm sm:text-base max-w-2xl lg:mx-0 mx-auto">Browse upcoming events. Use the filters below to narrow by category.</p>
          {homeView && (
            <div className="mt-4 hidden items-center justify-center gap-3 lg:flex lg:justify-start">
              <Switch
                id="hide-upcoming-event-cards"
                checked={hideUpcomingEventCards}
                onCheckedChange={setHideUpcomingEventCards}
              />
              <label
                htmlFor="hide-upcoming-event-cards"
                className="cursor-pointer text-sm font-medium text-muted-foreground"
              >
                Hide upcoming event cards
              </label>
            </div>
          )}
        </div>
        <div className="lg:hidden w-full">
          {calendarViewRequested || homeView ? (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                <div
                  className="flex justify-center gap-2"
                  role="group"
                  aria-label="Mobile calendar view"
                >
                  <Button
                    type="button"
                    size="sm"
                    variant={
                      mobileCalendarView === 'scroll' ? 'default' : 'outline'
                    }
                    aria-pressed={mobileCalendarView === 'scroll'}
                    onClick={() => setMobileCalendarView('scroll')}
                  >
                    3-day scroll
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={
                      mobileCalendarView === 'three-day-only'
                        ? 'default'
                        : 'outline'
                    }
                    aria-pressed={mobileCalendarView === 'three-day-only'}
                    onClick={() => setMobileCalendarView('three-day-only')}
                  >
                    3 days only
                  </Button>
                </div>
                <div className="relative min-w-[180px] flex-1 sm:max-w-[240px]">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={eventSearchQuery}
                    onChange={event => setEventSearchQuery(event.target.value)}
                    placeholder="Search events"
                    aria-label="Search calendar events"
                    className="h-9 w-full rounded-md border border-primary/15 bg-white pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                  {eventSearchQuery.trim().length >= 2 && (
                    <div className="absolute left-0 top-full z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-border bg-white shadow-xl">
                      {calendarSearchResults.length > 0 ? (
                        calendarSearchResults.map(event => (
                          <button
                            key={event.id}
                            type="button"
                            onClick={() => handleCalendarSearchResult(event)}
                            className="block w-full border-b border-border/60 px-3 py-2 text-left last:border-0 hover:bg-secondary"
                          >
                            <span className="block text-sm font-semibold text-primary">
                              {event.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">
                              {event.date.toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}{' '}
                              · {event.time}
                            </span>
                          </button>
                        ))
                      ) : (
                        <p className="px-3 py-2 text-sm text-muted-foreground">
                          No matching events found.
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <select
                  value={calendarSearchFilter}
                  onChange={event => {
                    const value = event.target.value;
                    if (
                      value === 'no-expired' ||
                      value === 'newest-to-oldest' ||
                      value === 'oldest-to-newest'
                    ) {
                      setCalendarSearchFilter(value);
                    }
                  }}
                  aria-label="Filter calendar search results"
                  className="h-9 min-w-[155px] rounded-md border border-primary/15 bg-white px-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                >
                  <option value="no-expired">No expired events</option>
                  <option value="newest-to-oldest">Newest to oldest</option>
                  <option value="oldest-to-newest">Oldest to newest</option>
                </select>
              </div>
              <ThreeDayCalendarView
                getEventsForDay={getEventsForDay}
                jumpDate={calendarJumpDate}
                onDayClick={day => {
                  setCurrentDate(new Date(day.getFullYear(), day.getMonth(), 1));
                  handleDayClick(day);
                }}
                onDatePick={date => {
                  setCurrentDate(new Date(date.getFullYear(), date.getMonth(), 1));
                  setSelectedDate(date);
                }}
                onEventClick={handleEventClick}
                showOnlyThreeDays={mobileCalendarView === 'three-day-only'}
                selectedDate={selectedDate}
                selectedTypes={selectedTypes}
                setSelectedTypes={setSelectedTypes}
                today={today}
              />
            </>
          ) : null}
        </div>
        <div className={calendarViewRequested || homeView ? 'hidden' : 'lg:hidden w-full'}>
          <EventsListView sortedUpcomingEvents={sortedUpcomingEvents} timeFilter={timeFilter} setTimeFilter={setTimeFilter} highlightedEventId={highlightedEventId} navigate={navigate} onReset={resetFilters} selectedTypes={selectedTypes} setSelectedTypes={setSelectedTypes} showCalendarLink={homeView} eventSearchQuery={eventSearchQuery} setEventSearchQuery={setEventSearchQuery} />
        </div>
        <div className={`hidden lg:grid gap-12 items-start w-full relative ${homeView && hideUpcomingEventCards ? 'lg:grid-cols-1' : 'lg:grid-cols-[1.1fr_0.9fr]'}`}>
          <CalendarView currentDate={currentDate} setCurrentDate={setCurrentDate} selectedTypes={selectedTypes} setSelectedTypes={setSelectedTypes} monthDays={monthDays} emptyDaysBefore={emptyDaysBefore} getEventsForDay={getEventsForDay} onDayClick={handleDayClick} onDayHover={() => {}} onDayLeave={() => {}} onEventClick={handleEventClick} today={today} selectedDate={selectedDate} />
          {!hideUpcomingEventCards && (
            <EventsListView sortedUpcomingEvents={sortedUpcomingEvents} timeFilter={timeFilter} setTimeFilter={setTimeFilter} highlightedEventId={highlightedEventId} navigate={navigate} onReset={resetFilters} selectedTypes={selectedTypes} setSelectedTypes={setSelectedTypes} showCalendarLink={homeView} eventSearchQuery={eventSearchQuery} setEventSearchQuery={setEventSearchQuery} />
          )}
        </div>
      </div>
    </div>
  );
}
