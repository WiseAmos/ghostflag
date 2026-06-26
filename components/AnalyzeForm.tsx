"use client";

import { useEffect, useState } from "react";
import type { AnalysisResult } from "@/lib/heuristics";
import { decodeShareState, encodeShareState, type ShareState } from "@/lib/share";
import { TrustCard } from "./TrustCard";

const sampleText = `Senior Backend Engineer
Location: Berlin, Germany (Hybrid, 3 days/week)
Salary: €85,000–€110,000

You will join the Payments Platform team reporting to Lisa Müller, Engineering Manager. You will build Go services on PostgreSQL and Kafka, deployed to AWS via Terraform. We use Datadog for observability and Linear for project tracking.

Requirements:
- 5+ years building production backend systems
- Strong Go and SQL fundamentals
- Experience operating Kubernetes workloads
- Comfort with on-call rotations (1 week per quarter)

Hiring Manager: Lisa Müller (lisa@example.com)

Benefits: €1,500 annual learning budget, 30 days PTO, BVG transit pass, hybrid from our Mitte office.`;

const sampleGhost = `We're a fast-paced, dynamic environment looking for a rockstar developer to join our team! We're like a family. Competitive salary (DOE), uncapped commission, unlimited PTO. We wear many hats and move fast.

Looking for a self-starter, go-getter who is a team player and results-driven. Must be a 10x engineer comfortable at the bleeding edge of thought leadership.

Multiple openings. Ongoing recruitment. Personality assessment required. Send us your social media handles and a recent photo before the interview.`;

export function AnalyzeForm() {
  const [form, setForm] = useState<ShareState>({
    jobText: "",
    title: "",
    company: "",
    daysSincePosted: undefined,
  });
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const decoded = decodeShareState(new URLSearchParams(window.location.search));
    if (decoded.jobText.length > 0) {
      setForm(decoded);
      void analyze(decoded, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function analyze(nextForm = form, pushState = true) {
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextForm),
      });
      if (!response.ok) {
        const body = (await response.json()) as { error?: string };
        throw new Error(body.error ?? "Analysis failed.");
      }
      const data = (await response.json()) as AnalysisResult;
      setResult(data);
      if (pushState) {
        const params = encodeShareState(nextForm);
        window.history.replaceState(null, "", params ? `/?${params}` : "/");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Analysis failed.");
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(380px,0.95fr)] items-start">
      {/* ───────── INTAKE — Case File form ───────── */}
      <section className="case-file">
        <div className="flex items-center justify-between mb-6">
          <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)]">
            Form A-1 · Subject Statement Intake
          </div>
          <div className="stamp stamp-confidential">For Analysis</div>
        </div>

        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            void analyze();
          }}
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="case-field">
              <label htmlFor="title">Subject / Title</label>
              <input
                id="title"
                value={form.title ?? ""}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Senior Backend Engineer"
              />
            </div>
            <div className="case-field">
              <label htmlFor="company">Company of Record</label>
              <input
                id="company"
                value={form.company ?? ""}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="e.g. Acme Systems"
              />
            </div>
          </div>

          <div className="case-field">
            <label htmlFor="days">Days Since Posting</label>
            <input
              id="days"
              type="number"
              min={0}
              value={form.daysSincePosted ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  daysSincePosted:
                    e.target.value === "" ? undefined : Number(e.target.value),
                })
              }
              placeholder="e.g. 12"
            />
          </div>

          <div className="case-field">
            <label htmlFor="jobText">Statement of Work · Paste Full Posting</label>
            <textarea
              id="jobText"
              required
              value={form.jobText}
              onChange={(e) => setForm({ ...form, jobText: e.target.value })}
              placeholder="Paste the complete job description here. The full posting — not a summary. We read all of it."
            />
          </div>

          {error ? (
            <div className="font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--stamp)] border-l-2 border-[var(--stamp)] pl-3 py-1">
              Filing Error · {error}
            </div>
          ) : null}

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 pt-2">
            <button type="submit" className="file-button" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="pulse" />
                  Analyzing Evidence
                </>
              ) : (
                <>
                  File for Analysis
                  <span>→</span>
                </>
              )}
            </button>
            <div className="flex gap-3">
              <button
                type="button"
                className="file-button"
                style={{
                  background: "transparent",
                  color: "var(--ink)",
                  border: "1px solid var(--ink)",
                }}
                onClick={() =>
                  setForm({
                    ...form,
                    jobText: sampleText,
                    title: "Senior Backend Engineer",
                    company: "Acme Systems",
                    daysSincePosted: 5,
                  })
                }
              >
                Load · Legit
              </button>
              <button
                type="button"
                className="file-button"
                style={{
                  background: "transparent",
                  color: "var(--stamp)",
                  border: "1px solid var(--stamp)",
                }}
                onClick={() =>
                  setForm({
                    ...form,
                    jobText: sampleGhost,
                    title: "Rockstar Developer",
                    company: "",
                    daysSincePosted: 120,
                  })
                }
              >
                Load · Ghost
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* ───────── RESULT — The case file ───────── */}
      <aside className="lg:sticky lg:top-8">
        {result ? (
          <TrustCard result={result} jobText={form.jobText} />
        ) : (
          <div className="case-file">
            <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] mb-4">
              Case File · Pending
            </div>
            <p className="font-serif text-xl leading-snug text-[var(--ink-soft)] italic">
              Awaiting statement of work. File a posting to begin the
              analysis.
            </p>
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)] mt-6">
              The case file appears here once evidence is filed.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}