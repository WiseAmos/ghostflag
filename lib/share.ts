export type ShareState = {
  jobText: string;
  title?: string;
  company?: string;
  daysSincePosted?: number;
};

export function encodeShareState(state: ShareState): string {
  const params = new URLSearchParams();
  params.set("jobText", state.jobText);
  setOptional(params, "title", state.title);
  setOptional(params, "company", state.company);
  if (typeof state.daysSincePosted === "number") {
    params.set("daysSincePosted", String(state.daysSincePosted));
  }
  return params.toString();
}

export function decodeShareState(searchParams: URLSearchParams): ShareState {
  const rawDays = searchParams.get("daysSincePosted");
  const days = rawDays === null ? undefined : Number(rawDays);
  return {
    jobText: searchParams.get("jobText") ?? "",
    title: searchParams.get("title") ?? undefined,
    company: searchParams.get("company") ?? undefined,
    daysSincePosted: Number.isFinite(days) ? days : undefined,
  };
}

function setOptional(params: URLSearchParams, key: string, value: string | undefined): void {
  if (value && value.trim().length > 0) {
    params.set(key, value);
  }
}
