import { useState, type FormEvent } from "react";
import { CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitForm } from "@/lib/submit-form";
import { PARISH_COUNCIL_CANDIDATES } from "@shared/parish-council.ts";

export default function ParishCouncilVote() {
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const toggleCandidate = (candidate: string, checked: boolean) => {
    setSelectedCandidates(current =>
      checked
        ? current.includes(candidate)
          ? current
          : [...current, candidate]
        : current.filter(item => item !== candidate)
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedCandidates.length !== 3) {
      setErrorMessage("Please select exactly three candidates.");
      setStatus("error");
      return;
    }

    const formData = new FormData(event.currentTarget);
    setStatus("sending");
    setErrorMessage("");

    try {
      await submitForm("parish_council_vote", {
        voter_first_name: String(formData.get("first_name") ?? "").trim(),
        voter_last_name: String(formData.get("last_name") ?? "").trim(),
        candidate_1: selectedCandidates[0],
        candidate_2: selectedCandidates[1],
        candidate_3: selectedCandidates[2],
        comments: String(formData.get("comments") ?? "").trim(),
      });
      setStatus("success");
    } catch (error) {
      console.error("Parish Council vote submission failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Your vote could not be submitted. Please try again."
      );
      setStatus("error");
    }
  };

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
            Review the candidate biographies, then select your top three
            candidates.
          </p>

          <Card className="mt-8 border-primary/15 bg-white shadow-lg">
            <CardContent className="p-6 sm:p-8">
              {status === "success" ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto size-14 text-green-600" />
                  <h2 className="mt-4 font-serif text-3xl font-bold text-primary">
                    Thank you for voting
                  </h2>
                  <p className="mt-3 text-muted-foreground">
                    Your ballot has been submitted.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-8">
                  <section className="rounded-xl border border-primary/15 bg-primary/[0.04] p-5">
                    <h2 className="font-serif text-xl font-bold text-primary">
                      1. Read the candidate biographies
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Open the PDF, review each candidate&apos;s biography, and
                      then return to this page to vote.
                    </p>
                    <Button asChild className="mt-4">
                      <a
                        href="/uploads/ParishCouncilVoting2026.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink />
                        Open Candidate Biographies
                      </a>
                    </Button>
                  </section>

                  <section>
                    <h2 className="font-serif text-xl font-bold text-primary">
                      2. Enter your name
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="first-name">First name</Label>
                        <Input
                          id="first-name"
                          name="first_name"
                          className="mt-1"
                          required
                          maxLength={200}
                          autoComplete="given-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="last-name">Last name</Label>
                        <Input
                          id="last-name"
                          name="last_name"
                          className="mt-1"
                          required
                          maxLength={200}
                          autoComplete="family-name"
                        />
                      </div>
                    </div>
                  </section>

                  <fieldset>
                    <legend className="font-serif text-xl font-bold text-primary">
                      3. Select your top three candidates
                    </legend>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {selectedCandidates.length} of 3 selected
                    </p>
                    <div className="mt-4 grid gap-3">
                      {PARISH_COUNCIL_CANDIDATES.map(candidate => {
                        const checked = selectedCandidates.includes(candidate);
                        const disabled =
                          !checked && selectedCandidates.length >= 3;
                        return (
                          <Label
                            key={candidate}
                            htmlFor={`candidate-${candidate}`}
                            className={`flex items-center gap-3 rounded-lg border p-4 ${
                              disabled
                                ? "cursor-not-allowed opacity-60"
                                : "cursor-pointer hover:border-primary/40"
                            }`}
                          >
                            <Checkbox
                              id={`candidate-${candidate}`}
                              checked={checked}
                              disabled={disabled}
                              onCheckedChange={value =>
                                toggleCandidate(candidate, value === true)
                              }
                            />
                            <span>{candidate}</span>
                          </Label>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div>
                    <Label htmlFor="comments">Comments (optional)</Label>
                    <Textarea
                      id="comments"
                      name="comments"
                      className="mt-1"
                      rows={4}
                      maxLength={2000}
                      placeholder="Add any comments about the election."
                    />
                  </div>

                  {status === "error" && (
                    <Alert variant="destructive">
                      <AlertDescription>{errorMessage}</AlertDescription>
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    disabled={status === "sending"}
                    className="w-full"
                  >
                    {status === "sending" && <Loader2 className="animate-spin" />}
                    {status === "sending" ? "Submitting..." : "Submit My Vote"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
