import {
  ALWAYS_HIRING_MARKERS,
  BUZZWORDS,
  GENERIC_NOUNS,
  PLACEHOLDER_MARKERS,
  TEAM_DETAIL_MARKERS,
  TOOL_NAMES,
  UNPAID_ASKS,
} from "./patterns";

export type Flag = {
  category: "red" | "yellow" | "green";
  code: string;
  message: string;
  weight: number;
};

export type AnalysisInput = {
  jobText: string;
  title?: string;
  company?: string;
  daysSincePosted?: number;
};

export type AnalysisResult = {
  score: number;
  flags: Flag[];
  meta: {
    charCount: number;
    wordCount: number;
    buzzwordCount: number;
    specificToolCount: number;
    hasSalary: boolean;
  };
};

type Seniority = "junior" | "mid" | "senior" | "unknown";

const salaryPattern =
  /(?:[$£€]\s?\d{2,3}(?:,\d{3})?(?:k|K)?\s?(?:-|to|–|—)\s?[$£€]?\s?\d{2,3}(?:,\d{3})?(?:k|K)?|\d{2,3}(?:,\d{3})?\s?(?:-|to|–|—)\s?\d{2,3}(?:,\d{3})?\s?(?:USD|GBP|EUR|dollars|pounds))/i;

const locationPattern =
  /\b(?:[A-Z][a-z]+(?:\s[A-Z][a-z]+)*,\s?(?:AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|IA|ID|IL|IN|KS|KY|LA|MA|MD|ME|MI|MN|MO|MS|MT|NC|ND|NE|NH|NJ|NM|NV|NY|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VA|VT|WA|WI|WV|WY|USA|United States|UK|United Kingdom|Canada|Germany|France|Ireland|Netherlands|Australia))\b/;

const namePattern = /\b(?:contact|recruiter|hiring manager):\s?[A-Z][a-z]+(?:\s[A-Z][a-z]+)+/;

export function analyzeJob(input: AnalysisInput): AnalysisResult {
  const text = input.jobText.trim();
  const fullText = [input.title, input.company, text].filter(Boolean).join(" ");
  const lower = fullText.toLowerCase();
  const words = text.match(/\b[\w'-]+\b/g) ?? [];
  const flags: Flag[] = [];
  let score = 70;

  const addFlag = (flag: Flag) => {
    flags.push(flag);
    score += flag.weight;
  };

  let buzzwordCount = 0;
  for (const buzzword of BUZZWORDS) {
    if (!containsPhrase(lower, buzzword)) {
      continue;
    }
    buzzwordCount += 1;
    addFlag({
      category: "yellow",
      code: `BUZZWORD_${toCode(buzzword)}`,
      message: `"${buzzword}" is generic recruiting language that can mask a thin posting.`,
      weight: buzzword === "competitive salary" && hasSalaryRange(fullText) ? 0 : -3,
    });
  }

  for (const ask of UNPAID_ASKS) {
    if (containsPhrase(lower, ask)) {
      addFlag({
        category: "red",
        code: `UNPAID_ASK_${toCode(ask)}`,
        message: `"${ask}" asks for labor, personal data, or screening before a credible interview path.`,
        weight: -15,
      });
    }
  }

  const yearsRequired = extractYearsRequired(fullText);
  const seniority = inferSeniority(input.title ?? fullText);
  const mismatch = detectSeniorityMismatch(seniority, yearsRequired);
  if (mismatch) {
    addFlag({
      category: "red",
      code: "SENIORITY_EXPERIENCE_MISMATCH",
      message: mismatch,
      weight: -18,
    });
  } else if (seniority !== "unknown" && yearsRequired !== null) {
    addFlag({
      category: "green",
      code: "SENIORITY_EXPERIENCE_MATCH",
      message: "The title and stated years of experience appear aligned.",
      weight: 8,
    });
  }

  if (text.length > 0 && text.length < 200) {
    addFlag({
      category: "red",
      code: "TOO_SHORT",
      message: "The job description is under 200 characters, which is too thin to verify.",
      weight: -20,
    });
  }

  for (const marker of PLACEHOLDER_MARKERS) {
    if (containsPhrase(lower, marker)) {
      addFlag({
        category: "red",
        code: `PLACEHOLDER_${toCode(marker)}`,
        message: `The posting contains placeholder text: "${marker}".`,
        weight: -25,
      });
    }
  }

  const hasLocation = hasSpecificLocation(fullText);
  const toolCount = countTools(fullText);
  const properNounCount = countProperNouns(fullText);
  if (!hasLocation && isVagueCompanyText(lower, properNounCount, toolCount)) {
    addFlag({
      category: "yellow",
      code: "VAGUE_COMPANY_SIGNALS",
      message: "The posting lacks a concrete location and has few specific team, product, or tool references.",
      weight: -12,
    });
  }

  if (typeof input.daysSincePosted === "number" && input.daysSincePosted > 60) {
    addFlag({
      category: "yellow",
      code: "OLDER_THAN_60_DAYS",
      message: `This posting is ${input.daysSincePosted} days old, which can indicate a stale or evergreen listing.`,
      weight: -10,
    });
  }

  for (const marker of ALWAYS_HIRING_MARKERS) {
    if (containsPhrase(lower, marker)) {
      addFlag({
        category: "yellow",
        code: `ALWAYS_HIRING_${toCode(marker)}`,
        message: `"${marker}" can indicate an evergreen pipeline rather than an actively open role.`,
        weight: -12,
      });
    }
  }

  const hasSalary = hasSalaryRange(fullText);
  if (hasSalary) {
    addFlag({
      category: "green",
      code: "SALARY_RANGE_STATED",
      message: "The posting includes an explicit salary range.",
      weight: 10,
    });
  }

  if (toolCount >= 3) {
    addFlag({
      category: "green",
      code: "SPECIFIC_TOOLS_NAMED",
      message: `The posting names ${toolCount} specific tools or technologies.`,
      weight: 10,
    });
  }

  if (hasLocation) {
    addFlag({
      category: "green",
      code: "SPECIFIC_LOCATION",
      message: "The posting names a specific city and region or country.",
      weight: 8,
    });
  }

  if (hasTeamDetails(lower)) {
    addFlag({
      category: "green",
      code: "REAL_TEAM_DETAILS",
      message: "The posting includes concrete team, reporting, or project details.",
      weight: 8,
    });
  }

  if (hasContactLine(fullText)) {
    addFlag({
      category: "green",
      code: "SPECIFIC_CONTACT",
      message: "The posting includes a named contact or hiring manager line.",
      weight: 7,
    });
  }

  return {
    score: clamp(score),
    flags,
    meta: {
      charCount: text.length,
      wordCount: words.length,
      buzzwordCount,
      specificToolCount: toolCount,
      hasSalary,
    },
  };
}

function containsPhrase(lowerText: string, phrase: string): boolean {
  const escaped = phrase.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
  return pattern.test(lowerText);
}

function toCode(value: string): string {
  return value.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "").toUpperCase();
}

function hasSalaryRange(text: string): boolean {
  return salaryPattern.test(text);
}

function hasSpecificLocation(text: string): boolean {
  return locationPattern.test(text);
}

function countTools(text: string): number {
  return TOOL_NAMES.reduce((count, tool) => {
    const escaped = tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^A-Za-z0-9.+#])${escaped}([^A-Za-z0-9.+#]|$)`).test(text)
      ? count + 1
      : count;
  }, 0);
}

function countProperNouns(text: string): number {
  const matches = text.match(/\b[A-Z][a-zA-Z0-9.+#-]{2,}\b/g) ?? [];
  const ignored = new Set(["We", "You", "The", "This", "Our", "Remote", "Senior", "Junior"]);
  return matches.filter((word) => !ignored.has(word)).length;
}

function isVagueCompanyText(lowerText: string, properNounCount: number, toolCount: number): boolean {
  const genericCount = GENERIC_NOUNS.reduce(
    (count, noun) => count + (containsPhrase(lowerText, noun) ? 1 : 0),
    0,
  );
  return toolCount < 2 && properNounCount < 4 && genericCount >= 4;
}

function extractYearsRequired(text: string): number | null {
  const matches = [
    ...text.matchAll(/(\d+)\s?\+?\s*(?:-|to)?\s*(?:\d+\s*)?(?:years|yrs)/gi),
  ];
  if (matches.length === 0) {
    return null;
  }
  return Math.min(...matches.map((match) => Number(match[1])));
}

function inferSeniority(text: string): Seniority {
  const lower = text.toLowerCase();
  if (/\b(senior|sr\.?|lead|principal|staff)\b/.test(lower)) {
    return "senior";
  }
  if (/\b(junior|jr\.?|entry[- ]level|graduate|associate)\b/.test(lower)) {
    return "junior";
  }
  if (/\b(mid|intermediate|ii|level 2)\b/.test(lower)) {
    return "mid";
  }
  return "unknown";
}

function detectSeniorityMismatch(seniority: Seniority, yearsRequired: number | null): string | null {
  if (seniority === "senior" && yearsRequired !== null && yearsRequired <= 2) {
    return "The title is senior, but the stated experience requirement is 0-2 years.";
  }
  if (seniority === "junior" && yearsRequired !== null && yearsRequired >= 5) {
    return "The title is junior or entry-level, but the posting asks for 5+ years.";
  }
  return null;
}

function hasTeamDetails(lowerText: string): boolean {
  return TEAM_DETAIL_MARKERS.some((marker) => containsPhrase(lowerText, marker));
}

function hasContactLine(text: string): boolean {
  return namePattern.test(text);
}

function clamp(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}
