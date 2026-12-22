import type { Project } from "./projects";

/**
 * Technical ecosystem. `core` skills come verbatim from the resume's skills
 * list. `shipped` technologies are not on that list but are used in a
 * project. Project links (`usedIn`) are only drawn where the resume or the
 * project's repository states the relationship.
 */

export type SkillGroupId = "languages" | "interface" | "runtime" | "data" | "infra" | "intelligence" | "foundations";

export type Skill = {
  id: string;
  name: string;
  group: SkillGroupId;
  tier: "core" | "shipped";
  note?: string;
  usedIn?: { project: Project["id"]; relation: "built" | "sandbox" }[];
};

export const skillGroups: { id: SkillGroupId; label: string; code: string }[] = [
  { id: "languages", label: "Languages", code: "LANG" },
  { id: "intelligence", label: "AI & ML", code: "INTL" },
  { id: "infra", label: "Infrastructure", code: "INFR" },
  { id: "data", label: "Data", code: "DATA" },
  { id: "runtime", label: "Runtime & APIs", code: "RUNT" },
  { id: "interface", label: "Interface", code: "UI" },
  { id: "foundations", label: "Foundations", code: "FNDN" },
];

const built = (...ids: Project["id"][]) => ids.map((project) => ({ project, relation: "built" as const }));
const sandbox = (...ids: Project["id"][]) => ids.map((project) => ({ project, relation: "sandbox" as const }));

export const skills: Skill[] = [
  // Languages
  { id: "typescript", name: "TypeScript", group: "languages", tier: "core", usedIn: built("presentai") },
  { id: "python", name: "Python", group: "languages", tier: "core", usedIn: built("codeguard", "codebeacon", "aetheros"), note: "Static-analysis worker; FastAPI backend; OS test harness" },
  { id: "cpp", name: "C++", group: "languages", tier: "core", usedIn: [...sandbox("codebeacon"), ...built("aetheros")], note: "Freestanding C++20 kernel" },
  { id: "javascript", name: "JavaScript", group: "languages", tier: "core", usedIn: sandbox("codebeacon") },
  { id: "java", name: "Java", group: "languages", tier: "core", usedIn: sandbox("codebeacon") },
  { id: "sql", name: "SQL", group: "languages", tier: "core" },
  { id: "bash", name: "Bash", group: "languages", tier: "core" },
  { id: "nasm", name: "NASM", group: "languages", tier: "shipped", usedIn: built("aetheros"), note: "x86-64 assembly" },

  // AI & ML
  { id: "llms", name: "LLMs", group: "intelligence", tier: "core", usedIn: built("presentai", "codebeacon", "codeguard"), note: "Groq · GPT-OSS 120B" },
  { id: "ml", name: "Machine Learning", group: "intelligence", tier: "core", usedIn: built("codebeacon"), note: "Six-feature Random Forest" },

  // Infrastructure
  { id: "kafka", name: "Apache Kafka", group: "infra", tier: "core", usedIn: built("codeguard") },
  { id: "docker", name: "Docker", group: "infra", tier: "core", usedIn: built("aetheros") },
  { id: "gce", name: "GCE", group: "infra", tier: "core", note: "Google Compute Engine" },
  { id: "git", name: "Git", group: "infra", tier: "core" },
  { id: "minio", name: "MinIO", group: "infra", tier: "shipped", usedIn: built("codeguard") },
  { id: "qemu", name: "QEMU / KVM", group: "infra", tier: "shipped", usedIn: built("aetheros") },

  // Data
  { id: "redis", name: "Redis", group: "data", tier: "core", usedIn: built("presentai", "codebeacon", "codeguard") },
  { id: "drizzle", name: "Drizzle ORM", group: "data", tier: "core", usedIn: built("presentai", "codebeacon") },
  { id: "mongodb", name: "MongoDB", group: "data", tier: "core" },
  { id: "prisma", name: "Prisma ORM", group: "data", tier: "core" },
  { id: "postgres", name: "PostgreSQL", group: "data", tier: "shipped", usedIn: built("presentai", "codebeacon") },
  { id: "supabase", name: "Supabase", group: "data", tier: "shipped", usedIn: built("presentai", "codebeacon") },

  // Runtime & APIs
  { id: "node", name: "Node.js", group: "runtime", tier: "core", usedIn: built("presentai", "codeguard") },
  { id: "express", name: "Express.js", group: "runtime", tier: "core" },
  { id: "fastapi", name: "FastAPI", group: "runtime", tier: "shipped", usedIn: built("codebeacon") },
  { id: "graphql", name: "GraphQL", group: "runtime", tier: "shipped", usedIn: built("codeguard"), note: "Apollo Server & Client" },
  { id: "wasm", name: "WebAssembly", group: "runtime", tier: "shipped", usedIn: built("aetheros"), note: "Subset interpreter with 9 opcodes" },

  // Interface
  { id: "react", name: "React", group: "interface", tier: "core", usedIn: built("codebeacon", "codeguard"), note: "via Next.js" },
  { id: "nextjs", name: "Next.js", group: "interface", tier: "shipped", usedIn: built("codebeacon", "codeguard") },
  { id: "tailwind", name: "Tailwind CSS", group: "interface", tier: "core" },

  // Foundations
  { id: "dsa", name: "Data Structures & Algorithms", group: "foundations", tier: "core", note: "500+ problems · rated contests" },
];
