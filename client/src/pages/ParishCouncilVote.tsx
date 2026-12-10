import { ExternalLink } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ParishCouncilVote() {
  return (
    <div className="min-h-screen bg-[#fbfaf6]">
      <Header />
      <div className="pt-[var(--header-height)]" />

      <main className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-3xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-accent">
            Parish Council Election
          </p>
          <h1 className="font-serif text-4xl font-bold text-primary sm:text-5xl">
            Vote for Parish Council
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Review the candidate biographies below.
          </p>

          <Card className="mt-8 border-primary/15 bg-white shadow-lg">
            <CardContent className="p-6 sm:p-8">
              <div className="space-y-6">
                <Button asChild>
                  <a
                    href="/uploads/ParishCouncilVoting2026.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink />
                    Open Candidate Biographies
                  </a>
                </Button>

                <Alert>
                  <AlertTitle>Online voting is temporarily unavailable</AlertTitle>
                  <AlertDescription>
                    The voting form has been hidden while the submission service
                    is being updated. Please check back later before submitting
                    a ballot.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
