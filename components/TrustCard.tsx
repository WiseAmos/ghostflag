import type { AnalysisResult } from "@/lib/heuristics";
import { FlagList } from "./FlagList";

type TrustCardProps = {
  result: AnalysisResult;
  shareUrl: string;
};

export function TrustCard({ result, shareUrl }: TrustCardProps) {
  const status = getStatus(result.score);

  return (
    <article className="border border-black/15 bg-white p-5 shadow-[6px_6px_0_#151515] sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.08em] text-black/55">
            Trust score
          </p>
          <h2 className={`mt-2 font-serif text-5xl leading-none ${status.color}`}>
            {result.score}/100
          </h2>
          <p className="mt-3 text-xl font-semibold">{status.label}</p>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm sm:min-w-64">
          <Metric label="Words" value={String(result.meta.wordCount)} />
          <Metric label="Buzzwords" value={String(result.meta.buzzwordCount)} />
          <Metric label="Tools" value={String(result.meta.specificToolCount)} />
          <Metric label="Salary" value={result.meta.hasSalary ? "Yes" : "No"} />
        </dl>
      </div>

      <div className="mt-7">
        <FlagList flags={result.flags} />
      </div>

      <div className="mt-7 border-t border-black/10 pt-5">
        <label
          className="text-sm font-semibold uppercase tracking-[0.08em] text-black/55"
          htmlFor="share-url"
        >
          Shareable URL
        </label>
        <input
          id="share-url"
          readOnly
          value={shareUrl}
          className="mt-2 w-full border border-black/20 bg-[#faf8f3] px-3 py-2 text-sm text-black/75"
          onFocus={(event) => event.currentTarget.select()}
        />
      </div>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-black/10 bg-[#faf8f3] p-3">
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-black/50">
        {label}
      </dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
    </div>
  );
}

function getStatus(score: number): { label: string; color: string } {
  if (score <= 39) {
    return { label: "Multiple red flags", color: "text-[#c43d3d]" };
  }
  if (score <= 69) {
    return { label: "Proceed carefully", color: "text-[#9a6a08]" };
  }
  return { label: "Stronger trust signals", color: "text-[#3d7a4b]" };
}
