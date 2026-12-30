import { Link } from "wouter";
import { ArrowLeft, ExternalLink, FileText } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";

export default function BishopsLetterForSpanishMass() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fbfaf6]">
      <Header />
      <div className="pt-[var(--header-height)]" />

      <main className="container mx-auto flex-grow px-4 py-12">
        <Link
          href="/bulletin"
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary transition-colors hover:text-accent"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to Parish Bulletins
        </Link>

        <header className="mb-10 max-w-3xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-accent">
            Spanish Mass
          </p>
          <h1 className="font-serif text-4xl font-bold text-primary md:text-5xl">
            Bishop&apos;s Letter about Spanish Mass
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Read the bishop&apos;s letter in English or Spanish. The PDF
            documents will be posted here soon.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border border-primary/12 bg-white p-7 shadow-sm">
            <FileText className="mb-4 size-8 text-accent" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-bold text-primary">
              English
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Read the bishop&apos;s letter in English.
            </p>
            <a
              href="/English%20-%20Bishop%27s%20Letter%20for%20the%20spanish%20Mass.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-accent/90"
            >
              <ExternalLink size={16} aria-hidden="true" />
              View English PDF
            </a>
          </Card>

          <Card className="border border-primary/12 bg-white p-7 shadow-sm">
            <FileText className="mb-4 size-8 text-accent" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-bold text-primary">
              Español
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Lee la carta del obispo en español.
            </p>
            <a
              href="/Spanish-%20Bishop%20Letter%20for%20the%20spanish%20Mass.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-accent/90"
            >
              <ExternalLink size={16} aria-hidden="true" />
              Ver PDF en español
            </a>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
