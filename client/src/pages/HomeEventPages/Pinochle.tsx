import { ArrowLeft, CalendarDays, Clock, MapPin } from "lucide-react";
import { Link } from "wouter";
import CmsMarkdown from "@/components/CmsMarkdown";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const pinochleDescription = `The Knights of Columbus are hosting Pinochle!

If you want to learn how to play Pinochle (Pea-Knuckle), check out these resources:
- [Pinochle guide](https://bicyclecards.com/how-to-play/pinochle-2)
- [How to play Pinochle](https://www.youtube.com/watch?v=HSpIXNd5uec)`;

export default function Pinochle() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fbfaf6]">
      <Header />
      <div className="pt-[var(--header-height)]" />

      <main className="container mx-auto flex-grow px-4 py-10 md:py-16">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary hover:text-accent"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All Events
        </Link>

        <section className="mx-auto mt-8 max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9b762f]">
            Knights of Columbus
          </p>
          <h1 className="mt-3 font-serif text-5xl font-bold text-primary md:text-7xl">
            Pinochle Night
          </h1>
          <div className="mt-6 text-lg leading-relaxed text-muted-foreground">
            <CmsMarkdown>{pinochleDescription}</CmsMarkdown>
          </div>

          <Card className="mt-8 grid gap-6 rounded-3xl border border-primary/10 bg-white p-7 shadow-sm sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 size-5 shrink-0 text-accent" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  When
                </p>
                <p className="mt-1 font-semibold text-primary">
                  Check the calendar for upcoming dates
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-accent" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Time
                </p>
                <p className="mt-1 font-semibold text-primary">6:00 PM</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-accent" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Location
                </p>
                <p className="mt-1 font-semibold text-primary">
                  North Hall (Basement)
                </p>
              </div>
            </div>
          </Card>

          <Button asChild className="mt-8 bg-primary font-bold text-white">
            <Link href="/events">View the Parish Calendar</Link>
          </Button>
        </section>
      </main>

      <Footer />
    </div>
  );
}
