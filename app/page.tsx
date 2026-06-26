import { AnalyzeForm } from "@/components/AnalyzeForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#faf8f3]">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-8 sm:px-8 lg:px-10">
        <header className="mb-8 border-b border-black/15 pb-8">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#c43d3d]">
            Ghostflag
          </p>
          <h1 className="max-w-4xl font-serif text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
            Is this job posting real?
          </h1>
          <p className="mt-5 max-w-2xl text-xl leading-8 text-black/72">
            Paste the job description below. We&apos;ll tell you how much it stinks.
          </p>
        </header>

        <AnalyzeForm />

        <footer className="mt-auto pt-10">
          <p className="border-t border-black/15 pt-5 text-sm leading-6 text-black/60">
            Heuristic, not authoritative. Ghostflag uses local pattern matching and scoring only;
            it does not verify employers, scrape job boards, or replace your own judgment.
          </p>
        </footer>
      </div>
    </main>
  );
}
