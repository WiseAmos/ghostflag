# Ghostflag — Codex Build Brief

You are building **Ghostflag**, a web app that helps job-seekers detect ghost job
postings, recruiting spam, and fake "always-hiring" roles.

## Problem (background)

In 2024-2026, a substantial fraction of online job listings are either:
- **Ghost jobs** — posted with no intent to fill (resume harvesting, optics,
  "talent pipeline" theater)
- **Recruiting spam** — agencies reposting the same role every 30 days
  forever
- **Scam postings** — harvesting personal info / upfront fees
- **Always-hiring templates** — same JD copy-pasted across dozens of roles

Job-seekers waste dozens of hours per search on these. Existing tools
(Glassdoor, Indeed reviews) are reactive and slow. There's no fast, paste-the-JD,
get-a-trust-score tool.

## What you must build

A **Next.js 15 (App Router, Turbopack) + TypeScript + Tailwind** web app that:

1. Has a single page at `/` with a large textarea + "Analyze" button.
2. On submit, calls `POST /api/analyze` with `{ jobText: string, title?: string, company?: string, daysSincePosted?: number }`.
3. The API route runs a heuristic engine (see below) and returns a JSON response.
4. The page renders the result as a trust card with:
   - Score (0–100)
   - Color: red (0-39), yellow (40-69), green (70-100)
   - Each flag raised, with a short reason
   - A shareable URL (state encoded in URL params — no DB needed)
5. Has a footer with a clear "Heuristic, not authoritative" disclaimer.

## Heuristic engine requirements

Implement these signal classes, each contributing points to the score:

### Red-flag signals (subtract from trust)
- **Generic buzzwords** (each one counts):
  "rockstar", "ninja", "guru", "wizard", "work hard play hard",
  "wear many hats", "fast-paced", "we're like a family",
  "competitive salary" (without a number), "uncapped commission",
  "unlimited PTO", "best place to work", "disruptor",
  "synergy", "rockstar developer", "go-getter", "self-starter",
  "team player", "results-driven", "detail-oriented",
  "passionate", "driven", "dynamic environment", "move fast",
  "bleeding edge", "thought leader", "10x engineer"
- **Unpaid asks**: "unpaid trial", "unpaid project", "personality assessment",
  "send photo", "social media handles", "before interview", "upfront fee"
- **Title vs experience mismatch**: title says "Senior" but years_required is 0-2, or
  "Junior" but requires 5+
- **Length red flags**: JD under 200 characters (too generic) OR contains
  "Lorem ipsum" / "[Company Name]" placeholder tokens
- **Vague company signals**: missing location AND missing any proper-noun team / tool / product
  reference (heuristic: ratio of generic nouns to proper nouns is high)
- **Age concern**: if `daysSincePosted` provided and > 60 days, flag
- **"Always hiring" markers**: phrase patterns like "multiple openings",
  "ongoing recruitment", "always looking for"

### Trust signals (add to trust)
- **Salary range explicitly stated**: contains `$X-$Y` or `£X-£Y` etc.
- **Specific tools named** (>= 3 proper-noun software/tool references)
- **Specific location** (city + state/country, not "remote")
- **Real team details**: names of teams, reporting structure, specific projects
- **Seniority-experience match**: title and required years align
- **Specific contact / hiring manager name**: contains "Hiring Manager: X" or
  a real name with a contact line

### Output structure
```ts
type Flag = {
  category: 'red' | 'yellow' | 'green';
  code: string;          // e.g., "BUZZWORD_ROCKSTAR"
  message: string;       // user-facing explanation
  weight: number;        // how much it contributed
};

type AnalysisResult = {
  score: number;          // 0-100
  flags: Flag[];
  meta: {
    charCount: number;
    wordCount: number;
    buzzwordCount: number;
    specificToolCount: number;
    hasSalary: boolean;
  };
};
```

Start at score 70, then add/subtract based on flags. Clamp to [0, 100].

## File structure

```
/root/ghostflag/
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.mjs
├── README.md
├── .gitignore
├── app/
│   ├── layout.tsx
│   ├── page.tsx           # The main UI
│   ├── globals.css
│   └── api/
│       └── analyze/
│           └── route.ts   # POST handler
├── lib/
│   ├── heuristics.ts      # The scoring engine
│   ├── patterns.ts        # All the keyword lists
│   └── share.ts           # Encode/decode state in URL params
├── components/
│   ├── TrustCard.tsx
│   ├── FlagList.tsx
│   └── AnalyzeForm.tsx
└── __tests__/
    └── heuristics.test.ts # At least 5 test cases
```

## Design

- **Visual style**: editorial / serious. Cream (#faf8f3) background, black
  text, one red accent (#c43d3d), one green (#3d7a4b), serif headings (use
  Google Font "Source Serif 4" or "Crimson Pro"), sans body (Inter).
- **Hero**: large heading "Is this job posting real?", subheading "Paste the
  job description below. We'll tell you how much it stinks."
- **Result card**: score big at top (e.g., "34/100 — 🚩 Multiple red flags"),
  then a list of flags grouped by category, with the weight shown.
- **No icons library, no UI kit** — just hand-rolled Tailwind. Lean.
- **Mobile responsive**: form fills screen width on phones.

## Engineering constraints

1. **TypeScript strict mode.** No `any`.
2. **No external APIs.** Pure client-side / serverless function. No LLM call.
   No scraping. All heuristics are local.
3. **Tests**: at least 5 unit tests for the heuristic engine covering:
   - A clearly fake listing (lots of buzzwords, no salary, vague)
   - A clearly legit listing (specific tools, salary, location, team)
   - An edge case (very short listing)
   - Seniority mismatch detection
   - Unpaid-ask detection
4. **Use `vitest`** for testing (lighter than Jest, plays well with Next).
5. **Linting**: `npm run lint` must pass.
6. **Build**: `npm run build` must succeed.
7. **All env-vars optional.** No secrets required to run.

## Output deliverable

When you're done, the `/root/ghostflag/` repo must:
1. Build successfully (`npm run build` exit 0)
2. Pass tests (`npm test` exit 0)
3. Have a `README.md` explaining what it does, how to run it locally, and the
   heuristic disclaimer
4. Be committed with a clean git history (you choose how many commits)
5. Be pushed to GitHub: `https://github.com/WiseAmos/ghostflag` (created via
   the GitHub REST API; the token is in `~/.hermes/.env` as `GITHUB_TOKEN`)

## How to push to GitHub

The token in `~/.hermes/.env` has `repo` scope. To push:

```bash
# Load token
set -a; source ~/.hermes/.env; set +a

# Create the repo via REST API (already done once at user `WiseAmos` — verify
# with `curl -sS -H "Authorization: Bearer $GITHUB_TOKEN" \
#   https://api.github.com/repos/WiseAmos/ghostflag`)
curl -sS -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -X POST https://api.github.com/user/repos \
  -d '{"name":"ghostflag","description":"Heuristic ghost-job detector. Paste a JD, get a trust score.","private":false,"auto_init":false}'

# Configure remote with token (so git push works non-interactively)
git remote add origin https://${GITHUB_TOKEN}@github.com/WiseAmos/ghostflag.git
git push -u origin master
```

If the repo already exists (because the API call returned 422), just add the
remote and push.

## How to deploy to Vercel

The Vercel CLI is installed and authenticated as user `wiseamos`.

```bash
cd /root/ghostflag
vercel --prod --yes \
  --name ghostflag \
  --env NODE_ENV=production
```

Capture the deployment URL from the output (looks like
`https://ghostflag-abc123.vercel.app`).

## What I want you to do, in order

1. Scaffold the Next.js 15 app (`npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*" --eslint --use-npm` — but check if this is interactive; if so, write the files manually based on the create-next-app output).
2. Write `lib/patterns.ts` with the full keyword lists.
3. Write `lib/heuristics.ts` with the scoring engine.
4. Write `lib/share.ts` with URL state encode/decode.
5. Write the API route.
6. Write the UI components.
7. Write tests, run them, fix anything broken.
8. `npm run build` — must pass.
9. Commit in logical chunks.
10. Push to GitHub.
11. Deploy to Vercel.
12. Report back: the GitHub repo URL, the Vercel deploy URL, the test
    results, and a summary of any tradeoffs you made.

Use `--full-auto`. The repo at `/root/ghostflag/` is yours — write freely,
delete freely, restart freely.

If a step genuinely fails after 3 retries, STOP and tell me what failed with
the exact error message rather than fabricating success.

Begin.