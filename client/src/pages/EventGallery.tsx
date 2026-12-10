import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, ImageIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import eventGalleryDataRaw from "@/data/event_gallery.json";
import {
  getArchivedEventGalleryPosters,
  getEventGalleryPosters,
  type EventGalleryCategory,
  type EventGalleryData,
  type EventGalleryPoster,
} from "@/lib/event-gallery";

const eventGalleryData = eventGalleryDataRaw as EventGalleryData;

type EventGallerySection = EventGalleryCategory | "archived";

const categoryLabels: Record<EventGallerySection, string> = {
  upcoming: "Upcoming Parish Events",
  recurring: "Recurring Parish Events",
  archived: "Archived Parish Events",
};

function mediaExtension(mediaUrl: string): string {
  return mediaUrl.split("?")[0].split("#")[0].split(".").pop()?.toLowerCase() ?? "";
}

function isPdf(mediaUrl: string): boolean {
  return mediaExtension(mediaUrl) === "pdf";
}

function isImage(mediaUrl: string): boolean {
  return ["avif", "gif", "jpeg", "jpg", "png", "svg", "webp"].includes(
    mediaExtension(mediaUrl)
  );
}

function PosterMedia({ poster }: { poster: EventGalleryPoster }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [poster.mediaUrl]);

  if (failed) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 px-6 text-center">
        <ImageIcon className="size-10 text-primary/35" aria-hidden="true" />
        <p className="font-bold text-primary">Poster preview unavailable</p>
        <p className="max-w-md text-sm text-muted-foreground">
          The uploaded file could not be loaded. Open the full-size file or
          replace it in the CMS.
        </p>
        <a
          href={poster.mediaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-white"
        >
          <ExternalLink size={16} aria-hidden="true" />
          Open file
        </a>
      </div>
    );
  }

  if (isPdf(poster.mediaUrl)) {
    return (
      <iframe
        src={`${poster.mediaUrl}#view=FitH`}
        title={`${poster.title} poster`}
        className="h-[70vh] min-h-[340px] w-full rounded-xl bg-white"
        onError={() => setFailed(true)}
      />
    );
  }

  if (isImage(poster.mediaUrl)) {
    return (
      <img
        src={poster.mediaUrl}
        alt={poster.title}
        className="max-h-[70vh] w-full object-contain"
        loading="eager"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <a
      href={poster.mediaUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col items-center gap-3 rounded-2xl bg-white p-8 text-center text-primary shadow-sm"
    >
      <ImageIcon size={40} aria-hidden="true" />
      <span className="font-bold">Open {poster.title}</span>
    </a>
  );
}

function formatDate(dateKey?: string): string | null {
  if (!dateKey) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${dateKey.slice(0, 10)}T00:00:00`));
}

function EventSlideshow({
  posters,
  category,
}: {
  posters: EventGalleryPoster[];
  category: EventGallerySection;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentPoster = posters[currentIndex];

  useEffect(() => {
    setCurrentIndex(0);
  }, [category, posters.length]);

  if (!currentPoster) {
    return (
      <div className="rounded-2xl border border-dashed border-primary/20 bg-primary/[0.03] p-10 text-center text-muted-foreground">
        No posters are currently available in this category.
      </div>
    );
  }

  const showPrevious = () =>
    setCurrentIndex(index => (index - 1 + posters.length) % posters.length);
  const showNext = () =>
    setCurrentIndex(index => (index + 1) % posters.length);
  const startDate = formatDate(currentPoster.startsOn);
  const expiration = formatDate(currentPoster.expiresOn);
  const availabilityLabel =
    category === "archived"
      ? `Expired ${expiration}`
      : expiration
        ? `${startDate ? `Available ${startDate} through` : "Available through"} ${expiration}`
        : "Recurring / perpetual";

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border border-primary/12 bg-[#f2f0ea]">
        <div className="flex min-h-[340px] items-center justify-center p-3 sm:min-h-[520px] sm:p-6">
          <PosterMedia poster={currentPoster} />
        </div>

        {posters.length > 1 && (
          <>
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Previous poster"
              className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white shadow-lg transition hover:bg-primary/90"
            >
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next poster"
              className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white shadow-lg transition hover:bg-primary/90"
            >
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-accent">
            {availabilityLabel}
          </p>
          <h3 className="mt-1 font-serif text-2xl font-bold text-primary">
            {currentPoster.title}
          </h3>
          {currentPoster.description && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {currentPoster.description}
            </p>
          )}
        </div>
        <a
          href={currentPoster.mediaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-bold text-white shadow-md transition hover:bg-accent/90"
        >
          <ExternalLink size={16} aria-hidden="true" />
          View full size
        </a>
      </div>

      {posters.length > 1 && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {posters.map((poster, index) => (
            <button
              key={`${poster.mediaUrl}-${poster.title}`}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Show ${poster.title}`}
              aria-current={index === currentIndex ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all ${
                index === currentIndex
                  ? "w-8 bg-accent"
                  : "w-2.5 bg-primary/20 hover:bg-primary/40"
              }`}
            />
          ))}
          <span className="ml-2 text-xs font-semibold text-muted-foreground">
            {currentIndex + 1} / {posters.length}
          </span>
        </div>
      )}
    </div>
  );
}

export default function EventGallery() {
  const upcomingPosters = getEventGalleryPosters(
    eventGalleryData.posters,
    "upcoming"
  );
  const recurringPosters = getEventGalleryPosters(
    eventGalleryData.posters,
    "recurring"
  );
  const archivedPosters = getArchivedEventGalleryPosters(
    eventGalleryData.posters
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfaf6]">
      <Header />
      <div className="pt-[var(--header-height)]" />

      <main className="container mx-auto flex-grow px-4 py-12">
        <div className="mb-10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-accent">
            Parish Events
          </p>
          <h1 className="font-serif text-5xl font-bold text-primary md:text-6xl">
            {eventGalleryData.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            {eventGalleryData.description}
          </p>
        </div>

        <Card className="rounded-3xl border border-primary/12 bg-white p-4 shadow-lg sm:p-8">
          <Accordion
            type="single"
            collapsible
            defaultValue="upcoming"
            className="w-full"
          >
            {(
              [
                ["upcoming", upcomingPosters],
                ["recurring", recurringPosters],
                ["archived", archivedPosters],
              ] as const
            ).map(([category, posters]) => (
              <AccordionItem
                key={category}
                value={category}
                className="border-primary/15"
              >
                <AccordionTrigger className="py-6 font-serif text-xl font-bold text-primary hover:no-underline sm:text-2xl">
                  <span className="flex items-center gap-3">
                    {categoryLabels[category]}
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 font-sans text-xs font-bold text-primary">
                      {posters.length}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-8">
                  <EventSlideshow posters={posters} category={category} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
