import Header from "@/components/Header";
import Footer from "@/components/Footer";
import type { EventLandingPageProps } from "@/components/eventfolders/types";

export default function ParishCouncilLanding({ event }: EventLandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#fbfaf6]">
      <Header />
      <div className="pt-[var(--header-height)]" />
      <main className="container mx-auto flex-grow px-4 py-12">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">
            Parish Life
          </p>
          <h1 className="mt-3 font-serif text-5xl font-bold text-primary">
            Parish Pastoral Council
          </h1>
          <div className="mt-6 rounded-2xl border border-primary/10 bg-white p-5 text-sm text-muted-foreground">
            <p className="font-semibold text-primary">{event.title}</p>
            <p>
              {event.date.toLocaleDateString(undefined, {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
              {" · "}
              {event.time}
              {" · "}
              {event.location}
            </p>
          </div>

          <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
            <p>
              The Parish Pastoral Council is a consultative group of parishioners called to work alongside our pastor to foster the spiritual and pastoral life of our parish. Rather than managing day-to-day operations or finances, the council serves as a listening ear and a source of practical wisdom for the whole community.
            </p>
            <p>
              Rooted in the mission of the Church, our council gathers to investigate, ponder, and recommend—specifically by:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li><strong className="text-primary">Listening to the community:</strong> Hearing the needs, hopes, and concerns of parishioners across all ages and ministries.</li>
              <li><strong className="text-primary">Discerning pastoral goals:</strong> Looking at the big picture of parish life to see what is going well, where we can grow, and how we can better live out the Gospel.</li>
              <li><strong className="text-primary">Building unity and mission:</strong> Encouraging parishioners to share their gifts in worship, faith formation, fellowship, and service.</li>
            </ul>
            <section>
              <h2 className="font-serif text-3xl font-bold text-primary">What to Expect</h2>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                <li><strong className="text-primary">A consultative role:</strong> In accordance with Canon Law, the council advises and assists the pastor, who holds final decision-making responsibility. We seek consensus through prayerful discussion rather than majority-rules voting.</li>
                <li><strong className="text-primary">Whole-parish focus:</strong> Council members set aside individual preferences to look out for the good of the entire parish community.</li>
              </ul>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
