/**
 * Competitive-programming record. Static data from the resume / brief —
 * never fabricate live numbers.
 *
 * ⚠️ OPEN QUESTION: the brief states a Codeforces max rating of 1412 while
 * the resume PDF says 1212 (same contest, same date). The brief is the most
 * recent instruction, so 1412 is used here. Change `maxRating` below and the
 * rank tier, ladder and timeline all update automatically.
 */

export const codeforces = {
  platform: "Codeforces",
  maxRating: 1412,
  contest: "Codeforces Round 1118 (Div. 2)",
  date: "2026-08-29",
  href: "https://codeforces.com/profile/abhicodesnow",
} as const;

export const codechef = {
  platform: "CodeChef",
  globalRank: 164,
  contest: "Starters 244 (Div. 2)",
  date: "2026-06-24",
  href: "https://www.codechef.com/users/abhicodesnow",
} as const;

export const takeuforward = {
  platform: "TakeUForward",
  solved: 500,
  start: "2026-03",
  end: "2026-10",
} as const;

export const leetcode = {
  platform: "LeetCode",
  href: "https://leetcode.com/u/abhicodesnow/",
} as const;

/** Public Codeforces rank tiers (rating lower bounds). */
export const codeforcesTiers = [
  { name: "Newbie", min: 0, max: 1199, color: "#9aa1ab" },
  { name: "Pupil", min: 1200, max: 1399, color: "#7fd18b" },
  { name: "Specialist", min: 1400, max: 1599, color: "#5fd6d0" },
  { name: "Expert", min: 1600, max: 1899, color: "#6f9bff" },
  { name: "Candidate Master", min: 1900, max: 2099, color: "#c08cff" },
  { name: "Master", min: 2100, max: 2299, color: "#ffb86b" },
] as const;

export function codeforcesTier(rating: number) {
  return codeforcesTiers.find((t) => rating >= t.min && rating <= t.max) ?? codeforcesTiers[codeforcesTiers.length - 1];
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }) {
  // Fixed locale + UTC so server and client render identical strings.
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1)));
}
