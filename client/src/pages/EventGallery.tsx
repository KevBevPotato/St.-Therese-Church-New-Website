import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Grid3X3,
  Images,
  ImageIcon,
  Maximize2,
  Pause,
  Play,
  Presentation,
  X,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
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

async function loadPdfJs() {
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs;
}

function PdfPosterPreview({
  poster,
  onError,
}: {
  poster: EventGalleryPoster;
  onError: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | undefined;
    let destroyLoadingTask: (() => void) | undefined;

    async function renderFirstPage(previewCanvas: HTMLCanvasElement) {
      try {
        const pdfjs = await loadPdfJs();
        if (cancelled) return;

        const loadingTask = pdfjs.getDocument({ url: poster.mediaUrl });
        destroyLoadingTask = () => {
          void loadingTask.destroy();
        };
        const document = await loadingTask.promise;
        if (cancelled) return;

        const page = await document.getPage(1);
        if (cancelled) return;

        const context = previewCanvas.getContext("2d");
        if (!context) {
          throw new Error("The browser could not render this flyer preview.");
        }

        const viewport = page.getViewport({ scale: 2 });
        previewCanvas.width = Math.ceil(viewport.width);
        previewCanvas.height = Math.ceil(viewport.height);
        renderTask = page.render({
          canvas: previewCanvas,
          canvasContext: context,
          viewport,
        });
        await renderTask.promise;
      } catch (error) {
        if (!cancelled) {
          console.error(
            `Rendering the PDF preview for "${poster.title}" failed:`,
            error
          );
          onError();
        }
      }
    }

    void renderFirstPage(canvas);

    return () => {
      cancelled = true;
      renderTask?.cancel();
      destroyLoadingTask?.();
    };
  }, [onError, poster.mediaUrl, poster.title]);

  return (
    <div className="flex h-[clamp(180px,24vh,300px)] w-full items-center justify-center overflow-hidden">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${poster.title} flyer preview`}
        className="max-h-full max-w-full bg-white"
      />
    </div>
  );
}

function PosterMedia({ poster }: { poster: EventGalleryPoster }) {
  const [failed, setFailed] = useState(false);
  const handlePreviewError = useCallback(() => setFailed(true), []);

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
    return <PdfPosterPreview poster={poster} onError={handlePreviewError} />;
  }

  if (isImage(poster.mediaUrl)) {
    return (
      <img
        src={poster.mediaUrl}
        alt={poster.title}
        className="h-[clamp(180px,24vh,300px)] w-full object-contain"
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
  const [view, setView] = useState<"carousel" | "grid">("carousel");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSelectedIndex(current =>
          current === null ? null : (current - 1 + posters.length) % posters.length
        );
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setSelectedIndex(current =>
          current === null ? null : (current + 1) % posters.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [posters.length, selectedIndex]);

  if (posters.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-primary/20 bg-primary/[0.03] p-10 text-center text-muted-foreground">
        No flyers are currently available in this category.
      </div>
    );
  }

  const posterLink = (poster: EventGalleryPoster, index: number) => (
    <button
      key={`${poster.mediaUrl}-${poster.title}`}
      type="button"
      onClick={() => setSelectedIndex(index)}
      aria-label={`View ${poster.title} full size`}
      className="block w-full overflow-hidden text-left transition-opacity hover:opacity-90"
    >
      <PosterMedia poster={poster} />
    </button>
  );

  const selectedPoster =
    selectedIndex === null ? null : posters[selectedIndex];

  const showPrevious = () => {
    setSelectedIndex(current =>
      current === null ? null : (current - 1 + posters.length) % posters.length
    );
  };

  const showNext = () => {
    setSelectedIndex(current =>
      current === null ? null : (current + 1) % posters.length
    );
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(nextView: "carousel" | "grid" | "") => {
            if (nextView) setView(nextView);
          }}
          variant="outline"
          aria-label={`${categoryLabels[category]} view`}
          className="rounded-lg"
        >
          <ToggleGroupItem
            value="carousel"
            aria-label="Carousel view"
            className="gap-2 px-3"
          >
            <Images size={16} aria-hidden="true" />
            Carousel
          </ToggleGroupItem>
          <ToggleGroupItem
            value="grid"
            aria-label="Grid view"
            className="gap-2 px-3"
          >
            <Grid3X3 size={16} aria-hidden="true" />
            Grid
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {view === "grid" ? (
        <div className="grid grid-cols-3 gap-0">
          {posters.map(posterLink)}
        </div>
      ) : (
        <Carousel
          opts={{ align: "start", loop: posters.length > 4 }}
          className="w-full"
          aria-label={`${categoryLabels[category]} poster carousel`}
        >
          <CarouselContent
            className={
              posters.length <= 2
                ? "justify-center"
                : posters.length <= 4
                  ? "md:justify-center"
                  : ""
            }
          >
            {posters.map((poster, index) => (
              <CarouselItem
                key={`${poster.mediaUrl}-${poster.title}`}
                className="basis-1/2 pl-0 md:basis-1/4"
              >
                {posterLink(poster, index)}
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
      )}

      <Dialog
        open={selectedPoster !== null}
        onOpenChange={open => {
          if (!open) setSelectedIndex(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="fixed inset-0 left-0 top-0 z-[80] grid h-dvh w-screen max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-none border-0 bg-black p-0 sm:max-w-none"
        >
          {selectedPoster && (
            <>
              <DialogTitle className="sr-only">
                {selectedPoster.title}
              </DialogTitle>
              <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/75 to-transparent px-4 py-3 text-white">
                <p className="max-w-[calc(100%-4rem)] truncate font-serif text-lg font-bold">
                  {selectedPoster.title}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  className="rounded-full p-2 hover:bg-white/20"
                  aria-label="Close flyer"
                >
                  <X size={24} aria-hidden="true" />
                </button>
              </div>

              <div className="flex h-dvh items-center justify-center">
                {isPdf(selectedPoster.mediaUrl) ? (
                  <iframe
                    src={`${selectedPoster.mediaUrl}#view=Fit`}
                    title={`${selectedPoster.title} flyer`}
                    className="h-full w-full border-0 bg-white"
                  />
                ) : isImage(selectedPoster.mediaUrl) ? (
                  <img
                    src={selectedPoster.mediaUrl}
                    alt={selectedPoster.title}
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <a
                    href={selectedPoster.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-white px-5 py-3 font-bold text-primary"
                  >
                    Open {selectedPoster.title}
                  </a>
                )}
              </div>

              {posters.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevious}
                    className="absolute left-3 top-1/2 z-20 size-12 -translate-y-1/2 rounded-full bg-black/55 text-white hover:bg-black/75"
                    aria-label="Previous flyer"
                  >
                    <ChevronLeft className="mx-auto" size={32} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    className="absolute right-3 top-1/2 z-20 size-12 -translate-y-1/2 rounded-full bg-black/55 text-white hover:bg-black/75"
                    aria-label="Next flyer"
                  >
                    <ChevronRight className="mx-auto" size={32} aria-hidden="true" />
                  </button>
                </>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const SLIDESHOW_INTERVAL_MS = 5000;

function SlideshowOverlay({
  open,
  posters,
  startFullscreen,
  onFullscreenStarted,
  onClose,
}: {
  open: boolean;
  posters: EventGalleryPoster[];
  startFullscreen: boolean;
  onFullscreenStarted: () => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setIndex(0);
    setPlaying(true);
  }, [open]);

  useEffect(() => {
    if (!open || !startFullscreen) return;
    const frame = window.requestAnimationFrame(() => {
      const container = containerRef.current;
      if (container && document.fullscreenEnabled) {
        container.requestFullscreen?.().catch(() => undefined);
      }
      onFullscreenStarted();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, startFullscreen, onFullscreenStarted]);

  useEffect(() => {
    if (!open || !playing || posters.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex(current => (current + 1) % posters.length);
    }, SLIDESHOW_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [open, playing, posters.length, index]);

  useEffect(() => {
    if (!open || posters.length === 0) return;

    const next = posters[(index + 1) % posters.length];
    if (next && isImage(next.mediaUrl)) {
      const image = new Image();
      image.src = next.mediaUrl;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex(current => (current - 1 + posters.length) % posters.length);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex(current => (current + 1) % posters.length);
      }
      if (event.key === " " || event.key === "k") {
        event.preventDefault();
        setPlaying(current => !current);
      }
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [index, onClose, open, posters]);

  if (!open || posters.length === 0) return null;

  const poster = posters[index];
  const showPrevious = () => {
    setIndex(current => (current - 1 + posters.length) % posters.length);
  };
  const showNext = () => {
    setIndex(current => (current + 1) % posters.length);
  };
  const enterFullscreen = () => {
    containerRef.current?.requestFullscreen?.().catch(() => undefined);
  };
  const closeSlideshow = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => undefined);
    }
    onClose();
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black text-white"
    >
      <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-5 py-4">
        <p className="truncate pr-4 font-serif text-xl font-bold sm:text-2xl">
          {poster.title}
        </p>
        <span className="shrink-0 rounded-full bg-black/50 px-3 py-1 text-sm tabular-nums">
          {index + 1} / {posters.length}
        </span>
      </div>

      {isPdf(poster.mediaUrl) ? (
        <iframe
          src={`${poster.mediaUrl}#view=Fit`}
          title={`${poster.title} slideshow flyer`}
          className="h-full w-full border-0 bg-white"
        />
      ) : isImage(poster.mediaUrl) ? (
        <img
          src={poster.mediaUrl}
          alt={poster.title}
          className="h-full w-full object-contain p-2"
        />
      ) : (
        <a
          href={poster.mediaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-white px-5 py-3 font-bold text-primary"
        >
          Open {poster.title}
        </a>
      )}

      {posters.length > 1 && (
        <>
          <button
            type="button"
            onClick={showPrevious}
            className="absolute left-3 top-1/2 z-20 size-12 -translate-y-1/2 rounded-full bg-black/55 hover:bg-black/75"
            aria-label="Previous flyer"
          >
            <ChevronLeft className="mx-auto" size={32} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={showNext}
            className="absolute right-3 top-1/2 z-20 size-12 -translate-y-1/2 rounded-full bg-black/55 hover:bg-black/75"
            aria-label="Next flyer"
          >
            <ChevronRight className="mx-auto" size={32} aria-hidden="true" />
          </button>
        </>
      )}

      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/70 p-2">
        <button
          type="button"
          onClick={() => setPlaying(current => !current)}
          className="rounded-full p-2 hover:bg-white/20"
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
        >
          {playing ? <Pause size={22} /> : <Play size={22} />}
        </button>
        {!document.fullscreenElement && (
          <button
            type="button"
            onClick={enterFullscreen}
            className="rounded-full p-2 hover:bg-white/20"
            aria-label="Enter fullscreen"
          >
            <Maximize2 size={22} />
          </button>
        )}
        <button
          type="button"
          onClick={closeSlideshow}
          className="rounded-full p-2 hover:bg-white/20"
          aria-label="Exit slideshow"
        >
          <X size={22} />
        </button>
      </div>
    </div>
  );
}

export default function EventGallery() {
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [slideshowFullscreen, setSlideshowFullscreen] = useState(false);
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
  const slideshowPosters = [...upcomingPosters, ...recurringPosters];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("slideshow") === "1") setSlideshowOpen(true);
  }, []);

  const startSlideshow = (fullscreen: boolean) => {
    setSlideshowFullscreen(fullscreen);
    setSlideshowOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfaf6]">
      <Header />
      <div className="pt-[var(--header-height)]" />

      <main className="container mx-auto flex-grow px-4 py-12">
        <SlideshowOverlay
          open={slideshowOpen}
          posters={slideshowPosters}
          startFullscreen={slideshowFullscreen}
          onFullscreenStarted={() => setSlideshowFullscreen(false)}
          onClose={() => setSlideshowOpen(false)}
        />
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
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Use <strong>View Event Flyer Slideshow</strong> below to open all current upcoming and recurring flyers in a full-screen presentation.
          </p>
          {slideshowPosters.length > 0 && (
            <button
              type="button"
              onClick={() => startSlideshow(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-bold text-white shadow-md transition-colors hover:bg-primary/90"
            >
              <Presentation size={20} aria-hidden="true" />
              View Event Flyer Slideshow
            </button>
          )}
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
                <AccordionTrigger className="py-6 font-serif text-xl font-bold text-primary hover:no-underline sm:text-2xl [&>svg]:size-6 [&>svg]:text-accent">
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
