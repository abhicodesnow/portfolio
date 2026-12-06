/**
 * Personal profile — every value here comes from the resume or the brief.
 * The phone number on the resume is intentionally NOT published.
 */

export type SocialLink = {
  label: string;
  handle: string;
  href: string;
  /** Short label for tight layouts */
  short: string;
};

export const profile = {
  name: "Abhinav Kumar Jha",
  givenNames: "Abhinav Kumar",
  familyName: "Jha",
  initials: "AKJ",
  headline: ["Building intelligence.", "Engineering possibilities."] as const,
  summary:
    "Computer Science & Business undergraduate at IIIT Lucknow. Building intelligent systems, developer tools, and software at the intersection of engineering and AI.",
  email: "abhinavjha150@gmail.com",
  location: {
    city: "Lucknow",
    region: "Uttar Pradesh",
    country: "India",
    timeZone: "Asia/Kolkata",
    timeZoneLabel: "IST",
  },
  /** Neutral status — deliberately makes no availability claim. */
  status: {
    label: "Now",
    text: "B.Tech CSB · IIIT Lucknow",
  },
  focus: ["AI systems", "Developer tools", "Distributed infrastructure"],
} as const;

export const socials: SocialLink[] = [
  {
    label: "GitHub",
    short: "GH",
    handle: "abhicodesnow",
    href: "https://github.com/abhicodesnow",
  },
  {
    label: "LinkedIn",
    short: "IN",
    handle: "abhicodesnow",
    href: "https://www.linkedin.com/in/abhicodesnow/",
  },
  {
    label: "Codeforces",
    short: "CF",
    handle: "abhicodesnow",
    href: "https://codeforces.com/profile/abhicodesnow",
  },
  {
    label: "CodeChef",
    short: "CC",
    handle: "abhicodesnow",
    href: "https://www.codechef.com/users/abhicodesnow",
  },
  {
    label: "LeetCode",
    short: "LC",
    handle: "abhicodesnow",
    href: "https://leetcode.com/u/abhicodesnow/",
  },
];

export const primarySocials = socials.filter((s) =>
  ["GitHub", "LinkedIn"].includes(s.label),
);

export type EducationRecord = {
  id: string;
  institution: string;
  shortName: string;
  credential: string;
  field?: string;
  place: string;
  /** ISO month strings */
  start: string;
  end: string;
  metric: { label: string; value: string };
  coordinates: string;
};

export const education: EducationRecord[] = [
  {
    id: "iiitl",
    institution: "Indian Institute of Information Technology, Lucknow",
    shortName: "IIIT Lucknow",
    credential: "B.Tech",
    field: "Computer Science and Business",
    place: "Lucknow, Uttar Pradesh",
    start: "2024-08",
    end: "2028-08",
    metric: { label: "GPA", value: "7.50" },
    coordinates: "26.80° N · 81.02° E",
  },
  {
    id: "smhs",
    institution: "St. Michael's High School",
    shortName: "St. Michael's",
    credential: "High School Diploma",
    place: "Patna, Bihar",
    start: "2022-08",
    end: "2024-08",
    metric: { label: "Percentage", value: "91%" },
    coordinates: "25.59° N · 85.14° E",
  },
];

export const interests = [
  {
    id: "ai",
    title: "Artificial Intelligence",
    note: "Language models as reasoning engines inside real products — diagnostics, forensics, generation.",
  },
  {
    id: "ml",
    title: "Machine Learning",
    note: "Small, local models that earn their place — like a six-feature Random Forest estimating bug risk.",
  },
  {
    id: "distributed",
    title: "Distributed Systems",
    note: "Event-driven pipelines that stay calm under load: queues, pub/sub, object storage.",
  },
  {
    id: "infra",
    title: "Developer Infrastructure",
    note: "Tools that make other engineers faster — editors, analysers, sandboxes.",
  },
  {
    id: "fullstack",
    title: "Full-stack Engineering",
    note: "Type-safe from the database row to the pixel — TypeScript, Python, Postgres.",
  },
  {
    id: "algorithms",
    title: "Algorithms & Problem Solving",
    note: "Contest-tested thinking: 500+ problems, rated rounds on Codeforces and CodeChef.",
  },
  {
    id: "products",
    title: "Practical Software Products",
    note: "Shipping things people can actually open, use and share.",
  },
] as const;

export type InterestId = (typeof interests)[number]["id"];
