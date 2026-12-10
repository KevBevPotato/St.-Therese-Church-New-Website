import { useEffect, useState } from "react";
import { ExternalLink, ImageIcon } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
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
      <div className="flex h-[clamp(150px,20vh,240px)] flex-col items-center justify-center gap-2 px-3 text-center">
        <ImageIcon className="size-10 text-primary/35" aria-hidden="true" />
        <p className="font-bold text-primary">Preview unavailable</p>
        <p className="max-w-md text-xs text-muted-foreground">
          Open the full-size file or replace it in the CMS.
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
        className="h-[clamp(150px,20vh,240px)] w-full rounded-xl bg-white"
        onError={() => setFailed(true)}
      />
    );
  }

  if (isImage(poster.mediaUrl)) {
    return (
      <img
        src={poster.mediaUrl}
        alt={poster.title}
        className="h-[clamp(150px,20vh,240px)] w-full object-contain"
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

function EventSlideshow({
  posters,
  category,
}: {
  posters: EventGalleryPoster[];
  category: EventGallerySection;
}) {
  if (posters.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-primary/20 bg-primary/[0.03] p-10 text-center text-muted-foreground">
        No posters are currently available in this category.
      </div>
    );
  }

  return (
    <Carousel
      opts={{ align: "start", loop: posters.length > 3 }}
      className="w-full"
      aria-label={`${categoryLabels[category]} poster carousel`}
    >
      <CarouselContent className="-ml-3">
        {posters.map(poster => (
          <CarouselItem
            key={`${poster.mediaUrl}-${poster.title}`}
            className="basis-1/2 pl-3 md:basis-1/3"
          >
            <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-primary/12 bg-[#f2f0ea] shadow-sm">
              <div className="flex h-[clamp(150px,20vh,240px)] items-center justify-center p-2">
                <PosterMedia poster={poster} />
              </div>
              <div className="flex flex-1 flex-col gap-3 bg-white p-4">
                <h3 className="font-serif text-lg font-bold leading-tight text-primary">
                  {poster.title}
                </h3>
                {poster.description && (
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {poster.description}
                  </p>
                )}
                <a
                  href={poster.mediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center gap-2 text-sm font-bold text-accent hover:text-accent/80"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  View full size
                </a>
              </div>
            </article>
          </CarouselItem>
        ))}
      </CarouselContent>
      {posters.length > 2 && (
        <>
          <CarouselPrevious className="left-2 top-[clamp(75px,10vh,120px)] size-9 border-primary/20 bg-white/95 text-primary shadow-md hover:bg-white" />
          <CarouselNext className="right-2 top-[clamp(75px,10vh,120px)] size-9 border-primary/20 bg-white/95 text-primary shadow-md hover:bg-white" />
        </>
      )}
    </Carousel>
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
