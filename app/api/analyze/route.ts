import { NextResponse } from "next/server";
import { analyzeJob, type AnalysisInput } from "@/lib/heuristics";

type AnalyzePayload = {
  jobText?: unknown;
  title?: unknown;
  company?: unknown;
  daysSincePosted?: unknown;
};

export async function POST(request: Request) {
  let payload: AnalyzePayload;

  try {
    payload = (await request.json()) as AnalyzePayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof payload.jobText !== "string" || payload.jobText.trim().length === 0) {
    return NextResponse.json({ error: "jobText is required." }, { status: 400 });
  }

  const input: AnalysisInput = {
    jobText: payload.jobText,
    title: typeof payload.title === "string" ? payload.title : undefined,
    company: typeof payload.company === "string" ? payload.company : undefined,
    daysSincePosted:
      typeof payload.daysSincePosted === "number" ? payload.daysSincePosted : undefined,
  };

  return NextResponse.json(analyzeJob(input));
}
