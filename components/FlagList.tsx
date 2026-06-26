import type { Flag } from "@/lib/heuristics";

type FlagListProps = {
  flags: Flag[];
};

const groupOrder: Array<Flag["category"]> = ["red", "yellow", "green"];
const labels: Record<Flag["category"], string> = {
  red: "Red flags",
  yellow: "Watchlist",
  green: "Trust signals",
};

export function FlagList({ flags }: FlagListProps) {
  if (flags.length === 0) {
    return (
      <p className="border-t border-black/10 pt-5 text-sm text-black/70">
        No strong signals were detected. Add more job details for a better read.
      </p>
    );
  }

  return (
    <div className="space-y-6 border-t border-black/10 pt-6">
      {groupOrder.map((category) => {
        const grouped = flags.filter((flag) => flag.category === category);
        if (grouped.length === 0) {
          return null;
        }

        return (
          <section key={category}>
            <h3 className="mb-3 font-serif text-xl text-black">{labels[category]}</h3>
            <ul className="space-y-3">
              {grouped.map((flag) => (
                <li
                  key={`${flag.code}-${flag.message}`}
                  className="grid gap-2 border-l-2 border-black/20 pl-4 sm:grid-cols-[1fr_auto]"
                >
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.08em] text-black/55">
                      {flag.code.replaceAll("_", " ")}
                    </p>
                    <p className="mt-1 text-base leading-7 text-black/78">{flag.message}</p>
                  </div>
                  <span
                    className={`text-sm font-semibold ${
                      flag.weight < 0 ? "text-[#c43d3d]" : "text-[#3d7a4b]"
                    }`}
                  >
                    {flag.weight > 0 ? "+" : ""}
                    {flag.weight}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
