import { AnalyzeForm } from "@/components/AnalyzeForm";

export default function Home() {
  // Generate a pseudo-random case number client-side would be ideal but
  // we want it visible at first paint. Use date-derived seed.
  const caseSeed = Math.floor(Date.now() / 1000) % 99999;

  return (
    <main className="min-h-screen px-6 sm:px-10 py-10 sm:py-16 max-w-6xl mx-auto">
      {/* Masthead */}
      <header className="mb-12 sm:mb-16">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div>
            <div className="font-mono text-[10px] tracking-[0.28em] text-[var(--ink-muted)] uppercase mb-3">
              Investigative Tool · Established 2026
            </div>
            <h1 className="font-serif text-[64px] sm:text-[88px] leading-[0.9] tracking-[-0.03em] font-semibold text-[var(--ink)]">
              GHOST<span className="italic font-normal">flag</span>
            </h1>
            <p className="font-serif italic text-xl sm:text-2xl text-[var(--ink-soft)] mt-3 max-w-xl">
              A heuristic autopsy of job postings.
            </p>
          </div>
          <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-right text-[var(--ink-muted)] shrink-0">
            <div>Case № {String(caseSeed).padStart(5, "0")}</div>
            <div className="mt-1">
              Status: <span className="text-[var(--stamp)]">●</span> Awaiting Subject
            </div>
            <div className="mt-1">Filed: {new Date().toISOString().slice(0, 10)}</div>
          </div>
        </div>
        <hr className="doc-rule mt-10" />
        <p className="font-serif text-[15px] leading-relaxed text-[var(--ink-soft)] max-w-3xl mt-2">
          Paste a job description below. We will weigh it against patterns
          documented in confirmed ghost listings, recruiting spam, and
          template repost networks. The output is a status, a score, and an
          itemized evidence list. <span className="italic">Heuristic, not authoritative.</span>
        </p>
      </header>

      <AnalyzeForm />

      <hr className="doc-rule mt-20 mb-6" />

      <footer className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)] text-center">
        Evidence weighs · Not legal advice · Case closed when you stop reading
      </footer>
    </main>
  );
}