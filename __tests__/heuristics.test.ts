import { describe, expect, it } from "vitest";
import { analyzeJob } from "@/lib/heuristics";

describe("analyzeJob", () => {
  it("scores a clearly fake vague listing poorly", () => {
    const result = analyzeJob({
      title: "Rockstar Developer",
      jobText:
        "We are a fast-paced family looking for a rockstar ninja go-getter team player. Competitive salary, uncapped commission, multiple openings, ongoing recruitment. This company role has duties, responsibilities, tasks, skills, people, work, and opportunity.",
      daysSincePosted: 91,
    });

    expect(result.score).toBeLessThan(40);
    expect(result.meta.buzzwordCount).toBeGreaterThanOrEqual(5);
    expect(result.flags.some((flag) => flag.code === "OLDER_THAN_60_DAYS")).toBe(true);
  });

  it("rewards a clearly legitimate detailed listing", () => {
    const result = analyzeJob({
      title: "Senior Platform Engineer",
      company: "Northstar Health",
      jobText:
        "Location: Seattle, WA. Salary: $160,000-$190,000. You will report to Elena Morris, Engineering Manager, on the Platform team building a claims ingestion project with React, TypeScript, PostgreSQL, AWS, Docker, and Datadog. Requires 7+ years of backend or product engineering experience. Hiring Manager: Elena Morris.",
      daysSincePosted: 10,
    });

    expect(result.score).toBeGreaterThanOrEqual(90);
    expect(result.meta.hasSalary).toBe(true);
    expect(result.meta.specificToolCount).toBeGreaterThanOrEqual(3);
  });

  it("flags a very short listing", () => {
    const result = analyzeJob({
      title: "Operations Associate",
      jobText: "Great job. Apply now.",
    });

    expect(result.score).toBeLessThan(60);
    expect(result.flags.some((flag) => flag.code === "TOO_SHORT")).toBe(true);
  });

  it("detects senior title with junior experience", () => {
    const result = analyzeJob({
      title: "Senior Marketing Manager",
      jobText:
        "We need a Senior Marketing Manager in Boston, MA to join the growth team. Requires 1+ years of experience and work on HubSpot, Salesforce, and Tableau campaigns.",
    });

    expect(
      result.flags.some((flag) => flag.code === "SENIORITY_EXPERIENCE_MISMATCH"),
    ).toBe(true);
  });

  it("detects unpaid asks", () => {
    const result = analyzeJob({
      title: "Junior Designer",
      jobText:
        "Before interview, complete an unpaid project and send photo plus social media handles. The role is remote and requires 1+ years of Figma experience.",
    });

    expect(result.score).toBeLessThan(40);
    expect(result.flags.filter((flag) => flag.code.startsWith("UNPAID_ASK")).length).toBe(4);
  });
});
