"use client";

import { useEffect, useMemo, useState } from "react";
import type { AnalysisResult } from "@/lib/heuristics";
import { BUZZWORDS, UNPAID_ASKS, ALWAYS_HIRING_MARKERS } from "@/lib/patterns";

type Props = {
  result: AnalysisResult;
  jobText: string;
};

function statusForScore(score: number): {
  label: string;
  classification: "red" | "amber" | "green";
  verdict: string;
} {
  if (score < 40) {
    return {
      label: "FLAGGED",
      classification: "red",
      verdict: "Significant indicators of a ghost or spam posting.",
    };
  }
  if (score < 70) {
    return {
      label: "QUESTIONABLE",
      classification: "amber",
      verdict: "Some warning signs. Verify specifics before applying.",
    };
  }
  return {
    label: "CLEARED",
    classification: "green",
    verdict: "No significant red flags found.",
  };
}

export function TrustCard({ result, jobText }: Props) {
  const status = statusForScore(result.score);
  const [revealedFlags, setRevealedFlags] = useState(0);

  // Typewriter reveal — sequence flags in one by one.
  useEffect(() => {
    setRevealedFlags(0);
    if (result.flags.length === 0) return;
    const interval = setInterval(() => {
      setRevealedFlags((n) => {
        if (n >= result.flags.length) {
          clearInterval(interval);
          return n;
        }
        return n + 1;
      });
    }, 280);
    return () => clearInterval(interval);
  }, [result]);

  // Build a redacted view of the JD with offending phrases blacked out.
  const redactedSegments = useMemo(() => {
    const phrases = new Set<string>();
    for (const b of BUZZWORDS) phrases.add(b.toLowerCase());
    for (const u of UNPAID_ASKS) phrases.add(u.toLowerCase());
    for (const a of ALWAYS_HIRING_MARKERS) phrases.add(a.toLowerCase());

    // Build a single regex of all phrases, longest first so "rockstar developer"
    // matches before "rockstar".
    const sorted = [...phrases].sort((a, b) => b.length - a.length);
    if (sorted.length === 0) return [{ text: jobText, redacted: false }];
    const re = new RegExp(
      `\\b(${sorted.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`,
      "gi",
    );

    const out: { text: string; redacted: boolean }[] = [];
    let last = 0;
    for (const match of jobText.matchAll(re)) {
      const idx = match.index ?? 0;
      if (idx > last) out.push({ text: jobText.slice(last, idx), redacted: false });
      out.push({ text: match[0], redacted: true });
      last = idx + match[0].length;
    }
    if (last < jobText.length) out.push({ text: jobText.slice(last), redacted: false });
    return out;
  }, [jobText]);

  const scoreStr = String(result.score).padStart(3, "0");

  return (
    <div className="case-file relative">
      {/* Top corner stamp — placed right of the header row */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] mb-1">
            Case File · Filed
          </div>
          <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
            Evidence: {result.flags.length} item{result.flags.length === 1 ? "" : "s"} ·
            Words: {result.meta.wordCount}
          </div>
        </div>
        <div
          className={`stamp ${status.classification === "green" ? "stamp-cleared" : "stamp-confidential"} shrink-0`}
          aria-hidden
        >
          {status.label}
        </div>
      </div>

      {/* The score — big, typewriter-revealed */}
      <div className="mb-8">
        <div className="flex items-baseline gap-4">
          <div
            className="font-mono font-bold text-[88px] leading-none tracking-tight"
            style={{ color: `var(--${
              status.classification === "red" ? "stamp" : status.classification === "green" ? "ink" : "ink"
            })` }}
          >
            <span className="cursor">{scoreStr}</span>
          </div>
          <div className="font-mono text-[11px] tracking-[0.18em] uppercase text-[var(--ink-muted)]">
            / 100
          </div>
        </div>
        <div className="mt-3 font-serif text-lg italic text-[var(--ink-soft)] leading-snug">
          {status.verdict}
        </div>
      </div>

      <hr className="doc-rule" />

      {/* Itemized evidence */}
      <section className="mb-2">
        <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] mb-3">
          Exhibit A · Itemized Evidence
        </div>
        {result.flags.length === 0 ? (
          <div className="font-serif italic text-[var(--ink-soft)] py-6 text-center">
            Nothing flagged. The posting passed all heuristics.
          </div>
        ) : (
          <div>
            {result.flags.map((flag, i) => {
              const marker =
                flag.category === "red" ? "Flag" : flag.category === "yellow" ? "Note" : "Signal";
              const visible = i < revealedFlags;
              return (
                <div
                  key={`${flag.code}-${i}`}
                  className={`flag-entry flag-fade ${visible ? "" : "opacity-0"}`}
                  style={{ ["--delay" as string]: `${i * 0.05}s` }}
                >
                  <div
                    className={`flag-marker ${
                      flag.category === "green"
                        ? "green"
                        : flag.category === "yellow"
                          ? "amber"
                          : "red"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")} · {marker}
                  </div>
                  <div className="flag-body">
                    <p>{flag.message}</p>
                    <div className="flag-weight">
                      Weight {flag.weight > 0 ? "+" : ""}{flag.weight} · {flag.code}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {jobText && jobText.length > 0 ? (
        <>
          <hr className="doc-rule" />
          <section>
            <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)] mb-3">
              Exhibit B · Statement With Annotations
            </div>
            <p className="font-mono text-[9px] tracking-[0.14em] uppercase text-[var(--ink-muted)] mb-3">
              Redacted terms appear below. They were flagged by the analyzer.
            </p>
            <div className="font-serif text-[15px] leading-[1.75] text-[var(--ink-soft)] whitespace-pre-wrap">
              {redactedSegments.map((seg, i) =>
                seg.redacted ? (
                  <span key={i} className="redacted" title="Flagged term">
                    {seg.text}
                  </span>
                ) : (
                  <span key={i}>{seg.text}</span>
                ),
              )}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}