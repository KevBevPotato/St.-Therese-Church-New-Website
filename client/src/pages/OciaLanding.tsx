import Header from "@/components/Header";
import Footer from "@/components/Footer";
import type { EventLandingPageProps } from "@/components/eventfolders/types";

export default function OciaLanding({ event }: EventLandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#fbfaf6]">
      <Header />
      <div className="pt-[var(--header-height)]" />
      <main className="container mx-auto flex-grow px-4 py-12">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">
            Sacramental Preparation
          </p>
          <h1 className="mt-3 font-serif text-5xl font-bold text-primary">
            Order of Christian Initiation of Adults (OCIA)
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

          <div className="mt-8 space-y-7 text-lg leading-relaxed text-muted-foreground">
            <section>
              <h2 className="font-serif text-3xl font-bold text-primary">What is OCIA?</h2>
              <p className="mt-3">
                The Order of Christian Initiation of Adults (OCIA) is a gradual journey of conversion, discovery, and initiation into the Catholic Christian community. It provides a welcoming space to encounter God and respond to His invitation to a new way of life in the Catholic faith. Grounded in respect for each person&apos;s unique faith journey, OCIA offers an extended period of prayer, study, and fellowship where you can grow in your relationship with God and our parish community.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-3xl font-bold text-primary">Who is OCIA for?</h2>
              <p className="mt-3">OCIA is open to anyone seeking to explore the Catholic faith or complete their initiation, including:</p>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                <li>Unbaptized adults who wish to receive the sacraments of Baptism, Confirmation, and Eucharist (Holy Communion) in the Catholic Church.</li>
                <li>Baptized Christians from other denominations who wish to enter into full communion with the Catholic Church by receiving the sacraments of Confirmation and Eucharist.</li>
                <li>Baptized Catholics who have not yet completed their sacramental initiation and wish to receive Confirmation and Eucharist.</li>
              </ul>
            </section>
            <section>
              <h2 className="font-serif text-3xl font-bold text-primary">How does OCIA work?</h2>
              <p className="mt-3">
                Our journey is inspired by the earliest Christians described in Acts 2:42, who &ldquo;devoted themselves to the apostles&apos; teaching and fellowship, to the breaking of bread and the prayers.&rdquo; Each week, we live out this model as we walk through the Catechism of the Catholic Church:
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                <li><strong className="text-primary">The Apostles&apos; Teaching:</strong> We explore the core truths of what Catholics believe, how we celebrate, and how we live out the Gospel, guided by Scripture and the Catechism.</li>
                <li><strong className="text-primary">Fellowship:</strong> You&apos;ll walk alongside others who are asking questions and striving to live Gospel values, building genuine friendships along the way.</li>
                <li><strong className="text-primary">Breaking of Bread &amp; Prayer:</strong> We learn to pray together and reflect on the sacraments, preparing our hearts to enter more deeply into the life of the Church and the Eucharist.</li>
              </ul>
              <p className="mt-3">
                The process begins with a period of inquiry—an open, no-pressure environment to ask honest questions about the Catholic faith. Taking that first step to inquire does not commit you to becoming Catholic; it is simply an invitation to come and see.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
