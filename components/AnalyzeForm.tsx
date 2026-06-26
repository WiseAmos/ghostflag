"use client";

import { useEffect, useMemo, useState } from "react";
import type { AnalysisResult } from "@/lib/heuristics";
import { decodeShareState, encodeShareState, type ShareState } from "@/lib/share";
import { TrustCard } from "./TrustCard";

const sampleText = `Senior Product Engineer
Location: Austin, TX
Salary: $145,000-$175,000

Join the Platform team reporting to Maya Chen, Engineering Manager. You will build React, TypeScript, PostgreSQL, and AWS services for our billing migration project.

Requirements: 6+ years of product engineering experience, production ownership, and comfort working with design and data partners.

Hiring Manager: Maya Chen`;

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

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined" || form.jobText.trim().length === 0) {
      return "";
    }
    return `${window.location.origin}/?${encodeShareState(form)}`;
  }, [form]);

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
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.85fr)]">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void analyze();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold uppercase tracking-[0.08em] text-black/60">
              Title
            </span>
            <input
              value={form.title ?? ""}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              className="mt-2 w-full border border-black/20 bg-white px-3 py-3 outline-none focus:border-black"
              placeholder="Senior Product Engineer"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold uppercase tracking-[0.08em] text-black/60">
              Company
            </span>
            <input
              value={form.company ?? ""}
              onChange={(event) => setForm({ ...form, company: event.target.value })}
              className="mt-2 w-full border border-black/20 bg-white px-3 py-3 outline-none focus:border-black"
              placeholder="Acme Systems"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-semibold uppercase tracking-[0.08em] text-black/60">
            Days since posted
          </span>
          <input
            value={form.daysSincePosted ?? ""}
            onChange={(event) =>
              setForm({
                ...form,
                daysSincePosted:
                  event.target.value === "" ? undefined : Number(event.target.value),
              })
            }
            min={0}
            type="number"
            className="mt-2 w-full border border-black/20 bg-white px-3 py-3 outline-none focus:border-black"
            placeholder="12"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold uppercase tracking-[0.08em] text-black/60">
            Job description
          </span>
          <textarea
            required
            value={form.jobText}
            onChange={(event) => setForm({ ...form, jobText: event.target.value })}
            className="mt-2 min-h-[360px] w-full resize-y border border-black/20 bg-white px-4 py-4 leading-7 outline-none focus:border-black"
            placeholder="Paste the full posting here..."
          />
        </label>

        {error ? (
          <p className="border border-[#c43d3d]/40 bg-[#c43d3d]/10 px-4 py-3 text-sm text-[#9a2525]">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={isLoading}
            className="border border-black bg-black px-6 py-3 font-semibold text-white transition hover:bg-[#c43d3d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Analyzing..." : "Analyze"}
          </button>
          <button
            type="button"
            className="border border-black/25 px-6 py-3 font-semibold transition hover:border-black"
            onClick={() => setForm({ ...form, jobText: sampleText, title: "Senior Product Engineer" })}
          >
            Load sample
          </button>
        </div>
      </form>

      <div className="lg:pt-7">
        {result ? (
          <TrustCard result={result} shareUrl={shareUrl} />
        ) : (
          <div className="border border-black/15 bg-white p-6 shadow-[6px_6px_0_#151515] sm:p-8">
            <p className="font-serif text-3xl leading-tight">Your trust card will appear here.</p>
            <p className="mt-4 leading-7 text-black/70">
              The score starts at 70, then moves based on concrete trust signals and suspicious
              phrasing in the posting.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
