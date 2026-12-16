import { codechef, codeforces, takeuforward } from "./achievements";

/**
 * The academic and technical journey. Dates come from the resume / brief.
 * Projects are not dated on the resume, so they are drawn as a span across
 * the B.Tech years ("built during B.Tech") instead of being pinned to a
 * month that was never stated.
 */

export type JourneyEvent = {
  id: string;
  /** ISO date or month used to position the event on the time axis */
  at: string;
  /** Optional end for ranges */
  until?: string;
  label: string;
  title: string;
  body: string;
  kind: "education" | "milestone" | "practice" | "future";
};

export const journeyStart = "2022-06";
export const journeyEnd = "2028-10";

export const journey: JourneyEvent[] = [
  {
    id: "school",
    at: "2022-08",
    until: "2024-08",
    label: "2022 — 2024",
    title: "St. Michael's High School, Patna",
    body: "High School Diploma, completed with 91%.",
    kind: "education",
  },
  {
    id: "iiitl",
    at: "2024-08",
    until: "2028-08",
    label: "Aug 2024",
    title: "IIIT Lucknow",
    body: "B.Tech in Computer Science and Business begins. GPA 7.50.",
    kind: "education",
  },
  {
    id: "dsa",
    at: takeuforward.start,
    until: takeuforward.end,
    label: "Mar — Oct 2026",
    title: "The 500-problem run",
    body: "500+ data-structures and algorithms problems solved on TakeUForward.",
    kind: "practice",
  },
  {
    id: "codechef",
    at: codechef.date,
    label: "24 Jun 2026",
    title: `CodeChef — Global rank ${codechef.globalRank}`,
    body: `Highest global rank, ${codechef.contest}.`,
    kind: "milestone",
  },
  {
    id: "codeforces",
    at: codeforces.date,
    label: "29 Aug 2026",
    title: `Codeforces — ${codeforces.maxRating} max rating`,
    body: `Highest rating, reached at ${codeforces.contest}.`,
    kind: "milestone",
  },
  {
    id: "graduation",
    at: "2028-08",
    label: "2028",
    title: "B.Tech completes",
    body: "Expected graduation from IIIT Lucknow.",
    kind: "future",
  },
];

export const builtDuringBtech = {
  from: "2024-08",
  label: "Built during B.Tech",
  projects: ["PresentAI", "CodeBeacon", "CodeGuard-AI", "AetherOS"],
};
