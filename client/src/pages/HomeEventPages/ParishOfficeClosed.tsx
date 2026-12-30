import { ArrowLeft, CalendarDays } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ParishOfficeClosed() {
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

        <section className="mx-auto mt-8 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9b762f]">
            Parish Office
          </p>
          <h1 className="mt-3 font-serif text-5xl font-bold text-primary md:text-7xl">
            Parish Offices Closed
          </h1>
          <Card className="mt-8 flex items-start gap-4 rounded-3xl border border-primary/10 bg-white p-7 shadow-sm">
            <CalendarDays className="mt-1 size-6 shrink-0 text-accent" />
            <div>
              <h2 className="font-serif text-xl font-bold text-primary">
                Office closure
              </h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                The parish offices are closed for the day. Check the parish
                calendar for specific closure dates and upcoming events.
              </p>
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
