# Ghostflag

Ghostflag is a local heuristic checker for suspicious job postings. Paste a job description, add optional context like title, company, and days since posting, and it returns a trust score with the signals that moved the score.

## What It Checks

- Generic recruiting buzzwords and evergreen "always hiring" phrasing
- Unpaid labor or personal-data asks before a real interview
- Seniority and years-of-experience mismatches
- Too-short or placeholder-filled job descriptions
- Explicit salary ranges, specific locations, named tools, team details, and contact lines

The score starts at 70, then applies local weighted rules and clamps the result between 0 and 100.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Validate

```bash
npm test
npm run lint
npm run build
```

## Disclaimer

Ghostflag is heuristic, not authoritative. It does not call external APIs, scrape job boards, verify employers, or make claims about whether a company is legitimate. Treat the score as a fast triage aid, not a final decision.
