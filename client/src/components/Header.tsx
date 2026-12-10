import { useEffect, useMemo, useState, useRef } from "react";
import { Link } from "wouter";
import { Menu, X, ChevronDown, Search, CalendarDays, Clock, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  staticEvents,
  generateRecurringEventsForMonth,
} from "./eventfolders/events";
import { organizations } from "@/data/organizations";
import { staffMembers } from "../data/staff";
import { faithCategories } from "@/data/faith-formation";
import { getEventDetailPath } from "@/data/eventIds";
import headerData from "@/data/header_data.json";

interface HeaderProps {
  showMassTimes?: boolean;
  donateUrl?: string;
}

interface SearchResult {
  title: string;
  type: string;
  href: string;
  searchableText: string;
}

interface ParishLifeLink {
  href?: string;
  label: string;
  children?: ParishLifeLink[];
}

const SUNDAY_EVENING_MASS_CHANGE_START = new Date(2026, 11, 13);
const SUNDAY_EVENING_MASS_CHANGE_END = new Date(2027, 4, 3);

type SundayEveningMassPhase = "upcoming" | "temporary" | "regular";

function getSundayEveningMassPhase(): SundayEveningMassPhase {
  const now = new Date();
  if (now < SUNDAY_EVENING_MASS_CHANGE_START) return "upcoming";
  if (now < SUNDAY_EVENING_MASS_CHANGE_END) return "temporary";
  return "regular";
}

function DesktopParishLifeItem({
  link,
  depth = 0,
}: {
  link: ParishLifeLink;
  depth?: number;
}) {
  const hasChildren = !!link.children?.length;
  const groupStyles =
    depth === 0
      ? {
          group: "group/level0",
          item: "group-hover/level0:bg-secondary group-hover/level0:text-primary group-focus-within/level0:bg-secondary group-focus-within/level0:text-primary",
          submenu:
            "group-hover/level0:visible group-hover/level0:opacity-100 group-focus-within/level0:visible group-focus-within/level0:opacity-100",
        }
      : {
          group: "group/level1",
          item: "group-hover/level1:bg-secondary group-hover/level1:text-primary group-focus-within/level1:bg-secondary group-focus-within/level1:text-primary",
          submenu:
            "group-hover/level1:visible group-hover/level1:opacity-100 group-focus-within/level1:visible group-focus-within/level1:opacity-100",
        };
  const className = `flex items-center justify-between gap-3 px-4 py-2 text-sm text-foreground transition-colors hover:bg-secondary hover:text-primary ${groupStyles.item}`;
  const trailingIcon = hasChildren ? (
    <ChevronDown size={14} className="rotate-[-90deg]" aria-hidden="true" />
  ) : null;

  return (
    <div className={`relative ${groupStyles.group}`}>
      {link.href ? (
        <Link href={link.href} className={className}>
          <span>{link.label}</span>
          {trailingIcon}
        </Link>
      ) : (
        <button
          type="button"
          className={`${className} w-full text-left`}
          aria-haspopup={hasChildren ? "true" : undefined}
        >
          <span>{link.label}</span>
          {trailingIcon}
        </button>
      )}
      {hasChildren && (
        <div
          className={`invisible absolute left-full top-0 z-[61] min-w-[240px] rounded-r-md border border-l-0 border-border bg-white py-2 opacity-0 shadow-lg transition-opacity duration-200 ${groupStyles.submenu}`}
        >
          {link.children?.map(child => (
            <DesktopParishLifeItem
              key={child.href ?? child.label}
              link={child}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MobileParishLifeItem({
  link,
  depth = 0,
  onNavigate,
}: {
  link: ParishLifeLink;
  depth?: number;
  onNavigate: () => void;
}) {
  const indentation =
    depth === 0
      ? ""
      : depth === 1
        ? "ml-4 border-l-2 border-primary/15 pl-4"
        : "ml-8 border-l-2 border-primary/10 pl-4";

  return (
    <div className={`flex flex-col ${indentation}`}>
      {link.href ? (
        <Link
          href={link.href}
          className={`block py-2 font-medium transition-colors hover:text-primary ${
            depth === 0 ? "text-foreground" : "text-muted-foreground"
          }`}
          onClick={onNavigate}
        >
          {link.label}
        </Link>
      ) : (
        <span className="block py-2 font-semibold text-foreground">
          {link.label}
        </span>
      )}
      {link.children?.map(child => (
        <MobileParishLifeItem
          key={child.href ?? child.label}
          link={child}
          depth={depth + 1}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
}

const searchablePages: SearchResult[] = [
  {
    title: "Home",
    type: "Page",
    href: "/",
    searchableText: "home saint therese church",
  },
  {
    title: "About & Staff",
    type: "Page",
    href: "/about",
    searchableText: "about staff parish team",
  },
  {
    title: "Get Involved",
    type: "Page",
    href: "/get-involved",
    searchableText:
      "get involved serve volunteer connect groups liturgy Wednesday Family Faith Formation sacraments",
  },
  {
    title: "Join an Organization",
    type: "Page",
    href: "/join-an-organization",
    searchableText:
      "join an organization knights of columbus catholic daughters altar society st vincent de paul",
  },
  {
    title: "New to St. Thérèse?",
    type: "Page",
    href: "/new-to-st-therese",
    searchableText: "new visitor welcome first visit parish church mass times",
  },
  {
    title: "Bulletin",
    type: "Page",
    href: "/bulletin",
    searchableText: "bulletin weekly parish news",
  },
  {
    title: "Previous Bulletins",
    type: "Page",
    href: "/bulletin/previous",
    searchableText: "previous bulletins archive",
  },
  {
    title: "Next Week Bulletin",
    type: "Page",
    href: "/bulletin/next",
    searchableText: "next week bulletin",
  },
  {
    title: "Sacraments",
    type: "Page",
    href: "/sacraments",
    searchableText:
      "sacraments baptism reconciliation marriage communion confirmation",
  },
  {
    title: "Wednesday Family Faith Formation",
    type: "Page",
    href: "/faith-formation",
    searchableText: "Wednesday Family Faith Formation catechism religious education",
  },
  {
    title: "Liturgy",
    type: "Page",
    href: "/liturgy",
    searchableText:
      "lector usher altar server music ministry liturgy serve at mass",
  },
  {
    title: "Need Help",
    type: "Page",
    href: "/need-help",
    searchableText: "request help parish assistance support",
  },
  {
    title: "Contribute towards a Project",
    type: "Page",
    href: "/contribute",
    searchableText:
      "contribute volunteer serve Wednesday Night Supper Lead a Connect Group",
  },
  {
    title: "Connect Groups",
    type: "Page",
    href: "/connect-groups",
    searchableText:
      "connect groups parish life prayer fellowship scripture discussion small group community",
  },
  {
    title: "Parish Calendar",
    type: "Page",
    href: "/events",
    searchableText: "parish calendar events schedule",
  },
  {
    title: "Event Gallery",
    type: "Page",
    href: "/event-gallery",
    searchableText: "event gallery posters flyers upcoming recurring parish events",
  },
];

const searchableSacraments: SearchResult[] = [
  {
    title: "Marriage Preparation",
    type: "Sacrament",
    href: "/sacraments#marriage-preparation",
    searchableText:
      "marriage preparation matrimony wedding pre-cana engaged encounter",
  },
  {
    title: "Baptism Class",
    type: "Sacrament",
    href: "/sacraments#baptism-class",
    searchableText: "baptism class infant baptism godparents preparation",
  },
  {
    title: "First Eucharist & First Reconciliation",
    type: "Sacrament",
    href: "/sacraments#first-eucharist",
    searchableText:
      "first eucharist first reconciliation communion confession second grade religious education",
  },
  {
    title: "Confirmation",
    type: "Sacrament",
    href: "/sacraments#confirmation",
    searchableText:
      "confirmation sixth seventh grade holy spirit confirmation preparation ocia",
  },
  {
    title: "OCIA (Becoming Catholic)",
    type: "Sacrament",
    href: "/sacraments#ocia",
    searchableText:
      "ocia becoming catholic rcia adult initiation classes september easter vigil",
  },
];

const searchableOpportunities: SearchResult[] = [
  {
    title: "Lector Sign-up",
    type: "Parish Life",
    href: "/lector",
    searchableText:
      "lector sign up liturgy ministry proclaim the scriptures prayers of the faithful training scheduling support",
  },
  {
    title: "Usher Sign-up",
    type: "Parish Life",
    href: "/usher",
    searchableText:
      "usher sign up liturgy ministry welcome parishioners help with pews offertory basket",
  },
  {
    title: "Altar Server Sign-up",
    type: "Parish Life",
    href: "/altar-server",
    searchableText:
      "altar server sign up liturgy ministry serve at the altar book of the gospels chalice sacred items",
  },
  {
    title: "Music Ministry Sign-up",
    type: "Parish Life",
    href: "/music",
    searchableText:
      "music ministry sign up choir instrumentalist cantor sung prayer",
  },
  {
    title: "Wednesday Night Supper",
    type: "Parish Life",
    href: "/supper-week",
    searchableText:
      "wednesday night supper sponsor volunteer grocery pick-up food prep serving cleanup parish hospitality",
  },
  {
    title: "Nursery",
    type: "Parish Life",
    href: "/nursery",
    searchableText:
      "nursery parish council side chapel mothers during mass donations volunteers",
  },
  {
    title: "Youth Ministry Mentors",
    type: "Parish Life",
    href: "/youth-ministry-mentors",
    searchableText:
      "youth ministry mentors Wednesday Family Faith Formation guide high school students small-group leader",
  },
  {
    title: "Connect Groups",
    type: "Parish Life",
    href: "/connect-groups",
    searchableText:
      "connect groups parish life prayer fellowship scripture discussion small group community",
  },
  {
    title: "St. Vincent de Paul Food Drive",
    type: "Parish Life",
    href: "/st-vincent-de-paul-food-drive",
    searchableText:
      "st vincent de paul food drive sort and distribute food donations local families in need",
  },
  {
    title: "Altar Society",
    type: "Parish Life",
    href: "/altar-society",
    searchableText:
      "altar society women of the parish care for sacred linens altar vessels flowers decorations church service",
  },
  {
    title: "Knights of Columbus",
    type: "Parish Life",
    href: "/knights-of-columbus",
    searchableText:
      "knights of columbus catholic fraternal service organization charitable works Wednesday Family Faith Formation support community fellowship",
  },
  {
    title: "Catholic Daughters of the Americas",
    type: "Parish Life",
    href: "/catholic-daughters",
    searchableText:
      "catholic daughters of the americas prayer fellowship charitable works",
  },
];

export default function Header({
  showMassTimes = true,
  donateUrl,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScheduleUpdateVisible, setIsScheduleUpdateVisible] = useState(false);
  const [scheduleUpdateStep, setScheduleUpdateStep] = useState(0);
  const [dontShowScheduleUpdateAgain, setDontShowScheduleUpdateAgain] =
    useState(false);
  const [sundayEveningMassPhase, setSundayEveningMassPhase] =
    useState(getSundayEveningMassPhase);
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(69);
  const scheduleUpdateStorageKey = `mass-schedule-update-2026-12-${sundayEveningMassPhase}`;

  useEffect(() => {
    const now = Date.now();
    const nextChange =
      sundayEveningMassPhase === "upcoming"
        ? SUNDAY_EVENING_MASS_CHANGE_START
        : sundayEveningMassPhase === "temporary"
          ? SUNDAY_EVENING_MASS_CHANGE_END
          : null;
    if (!nextChange) return;

    const timeout = window.setTimeout(() => {
      setSundayEveningMassPhase(getSundayEveningMassPhase());
    }, Math.max(0, nextChange.getTime() - now));
    return () => window.clearTimeout(timeout);
  }, [sundayEveningMassPhase]);

  useEffect(() => {
    try {
      setIsScheduleUpdateVisible(
        window.localStorage.getItem(scheduleUpdateStorageKey) !== "dismissed"
      );
    } catch {
      setIsScheduleUpdateVisible(true);
    }
    setScheduleUpdateStep(0);
    setDontShowScheduleUpdateAgain(false);
  }, [scheduleUpdateStorageKey]);

  useEffect(() => {
    const measure = () => {
      if (headerRef.current) {
        const h = headerRef.current.getBoundingClientRect().height;
        setHeaderHeight(h);
        document.documentElement.style.setProperty("--header-height", `${h}px`);
      }
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const primaryLinks = headerData.primaryLinks;
  const parishLifeLinks: ParishLifeLink[] = headerData.parishLifeLinks;
  const externalLinks = headerData.externalLinks;
  const cmsDonateUrl = headerData.donateUrl;
  const resolvedDonateUrl = donateUrl ?? cmsDonateUrl;

  const searchResults = useMemo<SearchResult[]>(() => {
    const query = searchQuery.trim().toLowerCase();
    if (query.length < 2) return [];

    const recurringEvents = Array.from({ length: 13 }, (_, index) => {
      const date = new Date();
      date.setMonth(date.getMonth() + index);
      return generateRecurringEventsForMonth(
        date.getMonth(),
        date.getFullYear()
      );
    }).flat();

    const results = [
      ...searchablePages,
      ...searchableSacraments,
      ...searchableOpportunities,
      ...organizations.map(organization => ({
        title: organization.name,
        type: "Organization",
        href:
          organization.id === "st-vincent-de-paul"
            ? "/st-vincent-de-paul-food-drive"
            : `/${organization.id}`,
        searchableText: `${organization.name} ${organization.tagline} ${organization.description}`,
      })),
      ...staffMembers.map(member => ({
        title: member.name,
        type: member.titles[0] || "Staff",
        href: `/staff/${member.slug}`,
        searchableText: `${member.name} ${member.titles.join(" ")}`,
      })),
      ...faithCategories.map(category => ({
        title: category.title,
        type: "Wednesday Family Faith Formation",
        href: `/faith-formation/${category.id}`,
        searchableText: `${category.title} ${category.subtitle || ""} ${category.shortDescription} ${category.longDescription}`,
      })),
      ...[...staticEvents, ...recurringEvents]
        .filter(
          event =>
            event.title !== "Daily Mass" &&
            event.title !== "Daily Rosary" &&
            event.title !== "Holy Hour"
        )
        .map(event => ({
          title: event.title,
          type: "Event",
          href: event.linkedOpportunityId
            ? `/${event.linkedOpportunityId}`
            : getEventDetailPath(event.id),
          searchableText: `${event.title} ${event.description || ""} ${event.location}`,
        })),
    ];

    return results
      .map(result => {
        const title = result.title.toLowerCase();
        const searchableText = result.searchableText.toLowerCase();

        let score = 0;

        if (title.includes(query)) score += 100;
        if (title === query || title.startsWith(query)) score += 40;
        if (searchableText.includes(query)) score += 30;
        if (searchableText.startsWith(query)) score += 20;

        return { result, score };
      })
      .filter(
        ({ result, score }) =>
          score > 0 && result.searchableText.toLowerCase().includes(query)
      )
      .filter(({ result, score }, index, allResults) => {
        const firstMatchIndex = allResults.findIndex(
          item =>
            item.result.title === result.title &&
            item.result.href === result.href
        );
        return firstMatchIndex === index;
      })
      .sort(
        (a, b) =>
          b.score - a.score || a.result.title.localeCompare(b.result.title)
      )
      .map(({ result }) => result)
      .slice(0, 8);
  }, [searchQuery]);

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  const dismissScheduleUpdate = (persist = false) => {
    setIsScheduleUpdateVisible(false);
    if (persist) {
      try {
        window.localStorage.setItem(scheduleUpdateStorageKey, "dismissed");
      } catch {}
    }
  };

  const searchResultsList =
    searchResults.length > 0 ? (
      <div className="absolute right-0 top-full z-[60] mt-2 w-80 overflow-hidden rounded-md border border-border bg-white shadow-xl">
        {searchResults.map(result => (
          <Link
            key={`${result.type}-${result.href}-${result.title}`}
            href={result.href}
            onClick={closeSearch}
            className="block border-b border-border/60 px-4 py-3 last:border-0 hover:bg-secondary"
          >
            <span className="block text-sm font-semibold text-primary">
              {result.title}
            </span>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {result.type}
            </span>
            <span className="mt-1 block text-[10px] text-muted-foreground/80">
              {result.href}
            </span>
          </Link>
        ))}
      </div>
    ) : searchQuery.trim().length >= 2 ? (
      <div className="absolute right-0 top-full z-[60] mt-2 w-80 rounded-md border border-border bg-white px-4 py-5 text-sm text-muted-foreground shadow-xl">
        No matching pages, people, opportunities, or events found.
      </div>
    ) : null;

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border shadow-sm"
    >
      {/* Increased py-3 to py-4 to restore height */}
      <div className="relative z-50 bg-white/95 backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between gap-2 px-3 py-3 sm:gap-6 sm:px-4 sm:py-4">
          {/* Logo - Restored to h-20 */}
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2 transition-opacity hover:opacity-80 sm:shrink-0"
          >
            <img
              src="/Logo.webp"
              alt="Saint Thérèse Church logo"
              className="h-16 w-auto shrink-0 object-contain sm:h-20"
            />
            <span className="min-w-0 max-w-[155px] break-words font-serif text-[clamp(0.55rem,3.4vw,0.875rem)] font-bold leading-tight text-primary md:hidden xl:inline xl:max-w-none xl:text-lg">
              Saint Thérèse · The Little Flower
            </span>
          </Link>

          {/* Desktop Navigation - Restored gaps to gap-4 lg:gap-6 xl:gap-8 */}
          <nav className="relative z-50 hidden items-center justify-end gap-4 lg:gap-6 xl:gap-8 md:flex md:flex-1">
            {primaryLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="text-foreground hover:text-primary transition-colors font-semibold whitespace-nowrap text-base"
              >
                {link.label}
              </Link>
            ))}

            {/* DROPDOWN: Parish Life */}
            <div
              className="relative group"
              onMouseEnter={() => setIsDropdownOpen(true)}
              onMouseLeave={() => setIsDropdownOpen(false)}
            >
              <button className="flex items-center gap-1 text-foreground hover:text-primary transition-colors font-semibold whitespace-nowrap text-base">
                Parish Life{" "}
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute left-0 top-full z-[60] w-72 rounded-b-lg border border-border bg-white py-2 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
                  {parishLifeLinks.map(link => {
                    return (
                      <DesktopParishLifeItem
                        key={link.href ?? link.label}
                        link={link}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {externalLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:text-primary transition-colors font-semibold whitespace-nowrap text-base"
              >
                {link.label}
              </a>
            ))}

            {/* Facebook Link - Restored to h-20 w-20 */}
            <a
              href="https://www.facebook.com/TheLittleFlowerRapidCity"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-80 transition-opacity shrink-0"
              aria-label="Facebook"
            >
              <img
                src="/fb.webp"
                alt="Facebook"
                className="h-20 w-20 object-contain"
              />
            </a>

            <a
              href={resolvedDonateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0"
            >
              <Button
                size="sm"
                className="bg-primary hover:bg-primary/90 text-white px-4 py-1 text-xs uppercase tracking-widest font-bold"
              >
                Donate
              </Button>
            </a>

            <div className="relative flex items-center gap-2">
              {isSearchOpen && (
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={event => setSearchQuery(event.target.value)}
                  placeholder="Search parish site"
                  aria-label="Search parish site"
                  className="h-9 w-56 rounded-md border border-border bg-white px-3 text-sm text-foreground outline-none ring-primary/30 focus:ring-2"
                />
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsSearchOpen(open => !open)}
                aria-label={
                  isSearchOpen ? "Close search" : "Search parish site"
                }
                title={isSearchOpen ? "Close search" : "Search parish site"}
              >
                {isSearchOpen ? <X /> : <Search />}
              </Button>
              {isSearchOpen && searchResultsList}
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 hover:bg-secondary rounded-lg transition-colors shrink-0"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {showMassTimes && (
        <div className="relative z-0 bg-white/80 text-primary backdrop-blur-md">
          <div className="container mx-auto grid grid-cols-3 items-center gap-1 px-1 sm:gap-0 sm:px-4">
            <div className="relative min-w-0 py-2 text-center sm:py-3 sm:pr-6 sm:text-left">
              <p className="break-words text-[clamp(0.5rem,2.2vw,0.625rem)] font-bold uppercase leading-tight tracking-[0.04em] text-[#9b762f] sm:text-[10px] sm:tracking-[0.18em]">
                Sunday Mass
              </p>
              <p className="mt-0.5 flex flex-wrap items-center justify-center gap-x-1 break-words font-serif text-[clamp(0.48rem,2.2vw,0.875rem)] font-bold leading-tight sm:mt-1 sm:justify-start sm:text-sm lg:flex-nowrap lg:text-base">
                <span>
                  9:00 AM · {sundayEveningMassPhase === "regular" ? "5:30 PM" : "4:30 PM"}
                </span>
                <span className="whitespace-nowrap font-sans text-[clamp(0.48rem,2vw,0.75rem)] sm:text-xs lg:text-sm">
                  | 11:30 AM (Spanish)
                </span>
              </p>
              <p className="mt-1 hidden text-[10px] font-sans font-medium leading-tight opacity-80 lg:block">
                Confession: 8 AM & 3:30–4:30 PM
              </p>
            </div>
            <div className="min-w-0 py-2 text-center sm:px-6 sm:py-3 sm:text-left">
              <p className="break-words text-[clamp(0.5rem,2.2vw,0.625rem)] font-bold uppercase leading-tight tracking-[0.04em] text-[#9b762f] sm:text-[10px] sm:tracking-[0.18em]">
                Saturday Vigil
              </p>
              <p className="mt-0.5 break-words font-serif text-[clamp(0.5rem,2.8vw,0.875rem)] font-bold leading-tight sm:mt-1 sm:text-sm lg:text-base">
                4:30 PM{" "}
                <span className="hidden text-[10px] font-sans font-medium opacity-80 lg:inline lg:ml-2">
                  | Confession starts 3 PM
                </span>
              </p>
            </div>
            <div className="min-w-0 py-2 text-center sm:pl-6 sm:py-3 sm:text-left">
              <p className="break-words text-[clamp(0.5rem,2.2vw,0.625rem)] font-bold uppercase leading-tight tracking-[0.04em] text-[#9b762f] sm:text-[10px] sm:tracking-[0.18em]">
                Daily Mass
              </p>
              <p className="mt-0.5 break-words font-serif text-[clamp(0.5rem,2.8vw,0.875rem)] font-bold leading-tight sm:mt-1 sm:text-sm lg:text-base">
                7:30 AM (Mon - Fri) · 8:00 AM (Sat)
              </p>
            </div>
          </div>
        </div>
      )}

      {isScheduleUpdateVisible && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-primary/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-update-title"
        >
          <section className="my-4 w-full max-w-lg overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl">
            <div className="flex items-start justify-between bg-primary px-5 py-5 text-white sm:px-7">
              <div className="pr-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-accent">
                  Parish schedule
                </p>
                <h2
                  id="schedule-update-title"
                  className="mt-1 font-serif text-2xl font-bold sm:text-3xl"
                >
                  {scheduleUpdateStep === 0
                    ? "Sunday Mass Update"
                    : "Confession & Spanish Mass"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => dismissScheduleUpdate(false)}
                aria-label="Close schedule update"
                className="shrink-0 rounded-full p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 pt-5 sm:px-7">
              <div className="grid grid-cols-2 gap-2" aria-label="Wizard progress">
                {[0, 1].map(step => (
                  <div
                    key={step}
                    className={`h-1.5 rounded-full transition-colors ${
                      step <= scheduleUpdateStep ? "bg-accent" : "bg-primary/10"
                    }`}
                  />
                ))}
              </div>
            </div>

            {scheduleUpdateStep === 0 ? (
              <div className="px-5 py-6 sm:px-7">
                <div className="rounded-2xl border border-primary/10 bg-[#f8fafc] p-5">
                  <div className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                      <CalendarDays size={22} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-[#9b762f]">
                        {sundayEveningMassPhase === "upcoming"
                          ? "This Sunday, December 13"
                          : sundayEveningMassPhase === "temporary"
                            ? "Now through May 2"
                            : "Starting after May 2"}
                      </p>
                      <p className="mt-2 font-serif text-xl font-bold text-primary">
                        {sundayEveningMassPhase === "regular"
                          ? "Sunday evening Mass returns to 5:30 PM"
                          : "Sunday evening Mass is 4:30 PM"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-primary/10 p-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      Morning
                    </p>
                    <p className="mt-2 font-serif text-lg font-bold text-primary">9:00 AM</p>
                  </div>
                  <div className="rounded-2xl border border-primary/10 p-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      Evening
                    </p>
                    <p className="mt-2 font-serif text-lg font-bold text-primary">
                      {sundayEveningMassPhase === "regular" ? "5:30 PM" : "4:30 PM"}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="px-5 py-6 sm:px-7">
                <div className="space-y-3">
                  <div className="flex items-start gap-4 rounded-2xl border border-primary/10 p-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/20 text-primary">
                      <Clock size={19} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-bold text-primary">Sunday Confession</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {sundayEveningMassPhase === "upcoming"
                          ? "This Sunday, Confession is available at 8:00 AM and from 3:30–4:30 PM."
                          : "Confession is available at 8:00 AM and from 3:30–4:30 PM."}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 rounded-2xl border border-primary/10 p-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/20 text-primary">
                      <Check size={19} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-bold text-primary">Spanish Mass</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        Sunday at 11:30 AM at St. Thérèse.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="border-t border-primary/10 px-5 py-4 sm:px-7">
              {scheduleUpdateStep === 1 && (
                <label className="mb-4 flex cursor-pointer items-center gap-3 text-sm font-medium text-primary">
                  <input
                    type="checkbox"
                    checked={dontShowScheduleUpdateAgain}
                    onChange={event =>
                      setDontShowScheduleUpdateAgain(event.target.checked)
                    }
                    className="size-4 rounded border-primary/30 accent-primary"
                  />
                  Don&apos;t show this again
                </label>
              )}
              <div className="flex items-center justify-between gap-3">
                {scheduleUpdateStep === 0 ? (
                  <span />
                ) : (
                  <button
                    type="button"
                    onClick={() => setScheduleUpdateStep(0)}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-primary transition-colors hover:bg-secondary"
                  >
                    <ChevronLeft size={18} aria-hidden="true" />
                    Back
                  </button>
                )}
                {scheduleUpdateStep === 0 ? (
                  <button
                    type="button"
                    onClick={() => setScheduleUpdateStep(1)}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-primary/90"
                  >
                    Next
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      dismissScheduleUpdate(dontShowScheduleUpdateAgain)
                    }
                    className="rounded-full bg-accent px-5 py-3 text-sm font-bold text-primary shadow-md transition-colors hover:bg-accent/90"
                  >
                    I got it!
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <nav className="md:hidden border-t border-border bg-white">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
            <div className="relative">
              <div className="flex items-center gap-2">
                <Search
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  value={searchQuery}
                  onChange={event => setSearchQuery(event.target.value)}
                  placeholder="Search parish site"
                  aria-label="Search parish site"
                  className="h-10 min-w-0 flex-1 border-b border-border bg-transparent px-1 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
              {searchResultsList}
            </div>
            {primaryLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2 font-medium text-foreground transition-colors hover:text-primary"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col">
              <p className="py-2 text-xs font-bold uppercase tracking-widest text-[#9b762f]">
                Parish Life
              </p>
              {parishLifeLinks.map(link => (
                <MobileParishLifeItem
                  key={link.href ?? link.label}
                  link={link}
                  onNavigate={() => setIsMenuOpen(false)}
                />
              ))}
            </div>
            {externalLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block py-2 font-medium text-foreground transition-colors hover:text-primary"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <a
                href="https://www.facebook.com/TheLittleFlowerRapidCity"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:text-primary transition-colors flex items-center gap-2 font-medium"
              >
                <img
                  src="/fb.webp"
                  alt="Facebook"
                  className="h-10 w-10 object-contain" // Slightly smaller than desktop but bigger than previous mobile
                />
                Facebook
              </a>
            </div>

            <a
              href={resolvedDonateUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMenuOpen(false)}
              className="block"
            >
              <Button className="w-full bg-primary hover:bg-primary/90">
                Donate
              </Button>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
