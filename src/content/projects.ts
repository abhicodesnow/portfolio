/**
 * Selected work. Facts and links come from the resume (including the
 * hyperlinks embedded in the PDF); AetherOS postdates it and follows its
 * repository README and benchmarks. Nothing here is invented: if a link is
 * missing it stays `undefined` and the UI hides that action.
 */

export type ProjectLink = { label: string; href: string };

export type Project = {
  id: "presentai" | "codebeacon" | "codeguard" | "aetheros";
  index: string;
  title: string;
  /** Short subtitle used on the resume */
  kicker: string;
  category: string[];
  description: string;
  stack: string[];
  contributions: { title: string; body: string }[];
  features: string[];
  links: { github?: string; live?: string };
  accent: string;
};

export const projects: Project[] = [
  {
    id: "presentai",
    index: "01",
    title: "PresentAI",
    kicker: "AI slide generator",
    category: ["AI", "Full-stack"],
    description:
      "A full-stack AI presentation generator built with TypeScript, Node.js and PostgreSQL — from a single idea to a structured deck.",
    stack: ["TypeScript", "Node.js", "PostgreSQL", "Groq · GPT-OSS 120B", "Drizzle ORM", "Supabase", "Redis", "pnpm monorepo", "Vercel", "Render"],
    contributions: [
      {
        title: "Fast generation",
        body: "Integrated Groq's API with GPT-OSS 120B for lightning-fast slide content generation.",
      },
      {
        title: "Type-safe persistence",
        body: "A persistent, type-safe database layer using Drizzle ORM on Supabase PostgreSQL.",
      },
      {
        title: "Production monorepo",
        body: "A production-ready pnpm monorepo deployed across Vercel, Render and Redis.",
      },
    ],
    features: ["Prompt-to-deck generation", "Persistent presentations", "Split frontend / API deployment"],
    links: {
      github: "https://github.com/abhicodesnow/PresentAI",
      live: "https://presentai-vert.vercel.app/",
    },
    accent: "var(--color-presentai)",
  },
  {
    id: "codebeacon",
    index: "02",
    title: "CodeBeacon",
    kicker: "AI code forensics",
    category: ["AI", "Developer tools", "Code intelligence"],
    description:
      "A full-stack code analysis and execution platform built on Next.js, FastAPI and the Monaco editor — static analysis, a local ML model and an LLM reviewer in one workflow.",
    stack: ["Next.js", "FastAPI", "Monaco Editor", "Lizard (AST)", "Random Forest", "Groq · GPT-OSS 120B", "Redis", "Supabase Auth", "Drizzle ORM", "PostgreSQL"],
    contributions: [
      {
        title: "Analysis core",
        body: "AST parsing with Lizard and a POSIX-capped execution sandbox across C++, Python, Java, JavaScript and Rust.",
      },
      {
        title: "Local intelligence",
        body: "A locally implemented six-feature Random Forest for bug-probability prediction and Big-O estimation.",
      },
      {
        title: "LLM diagnostics",
        body: "Groq (GPT-OSS 120B) diagnostic reviews, one-click hazard auto-fixing and deterministic offline fallbacks.",
      },
      {
        title: "Editor experience",
        body: "Inline Monaco diagnostic markers, Vim mode, Redis caching, Supabase GitHub OAuth, Drizzle (PostgreSQL) persistence and public shareable report links.",
      },
    ],
    features: [
      "Multi-language sandbox: C++ · Python · Java · JS · Rust",
      "Bug probability & Big-O estimation",
      "One-click hazard auto-fix",
      "Deterministic offline fallbacks",
      "Inline diagnostics & Vim mode",
      "Shareable public reports",
    ],
    links: {
      github: "https://github.com/abhicodesnow/CodeBeacon",
    },
    accent: "var(--color-codebeacon)",
  },
  {
    id: "codeguard",
    index: "03",
    title: "CodeGuard-AI",
    kicker: "Plagiarism engine",
    category: ["AI", "Distributed systems", "Forensics"],
    description:
      "An event-driven, asynchronous, multi-stage code analysis and plagiarism detection platform — structural clone detection that survives renaming and reformatting, with an LLM forensic second opinion.",
    stack: ["Apache Kafka", "Redis", "MinIO", "Node.js", "Apollo GraphQL", "Busboy", "Python", "Groq · GPT-OSS 120B", "Next.js", "Apollo Client"],
    contributions: [
      {
        title: "Event-driven architecture",
        body: "An asynchronous, multi-stage analysis pipeline orchestrated through Apache Kafka, Redis and MinIO object storage.",
      },
      {
        title: "Zero-buffer uploads",
        body: "Busboy-to-MinIO multipart streaming middleware in Node.js and Apollo GraphQL, so large ZIP archives never exhaust server heap memory.",
      },
      {
        title: "AST & LSH detection",
        body: "A Python static-analysis worker combining AST normalisation, Winnowing fingerprinting and Locality-Sensitive Hashing to find structural clones resilient to variable renaming and formatting changes.",
      },
      {
        title: "LLM semantic forensics",
        body: "An AI forensic worker on GPT-OSS via Groq, with candidate-pair deduplication and rate limiting, producing structured plagiarism verdicts.",
      },
      {
        title: "Real-time dashboard",
        body: "Next.js and Apollo Client with GraphQL WebSocket subscriptions and Redis Pub/Sub streaming live job progress into interactive forensic similarity graphs.",
      },
    ],
    features: [
      "Kafka-orchestrated multi-stage pipeline",
      "Streaming ZIP ingestion",
      "AST normalisation + Winnowing + LSH",
      "LLM verdicts with deduplication & rate limiting",
      "Live progress over GraphQL subscriptions",
      "Interactive similarity graphs",
    ],
    links: {
      github: "https://github.com/abhicodesnow/CodeGuard-AI_Plagiarism_Engine",
    },
    accent: "var(--color-codeguard)",
  },
  {
    id: "aetheros",
    index: "04",
    title: "AetherOS",
    kicker: "Capability microkernel",
    category: ["Operating systems", "Low-level"],
    description:
      "An experimental x86-64 microkernel in freestanding C++20 and NASM, with its own desktop — watch IPC live, crash a userspace driver, and rewind an application while the rest of the system keeps running.",
    stack: ["C++20", "NASM", "x86-64", "Limine", "QEMU / KVM", "WebAssembly", "VirtIO", "CMake", "Python", "Docker", "GitHub Actions"],
    contributions: [
      {
        title: "Capability kernel",
        body: "Per-core preemptive scheduling, four-level paging with W^X, and capability-checked IPC averaging 1.15 µs per 64-byte round trip over one million iterations on QEMU/KVM.",
      },
      {
        title: "Copy-on-write checkpoints",
        body: "Snapshots a live process with 4 MiB of private data in a median 34.58 µs on KVM, then restores its registers and memory after a crash.",
      },
      {
        title: "Restartable drivers",
        body: "VirtIO block, VirtIO serial and PS/2 input run as isolated Ring 3 services; automated tests inject faults, restart them and check they work again.",
      },
      {
        title: "Desktop from scratch",
        body: "A software compositor with overlapping windows, three desks and fourteen apps. Files, Bash and Chromium run in a companion Linux VM behind native windows.",
      },
    ],
    features: [
      "Capability-based IPC",
      "Crash recovery by checkpoint rewind",
      "Restartable userspace drivers",
      "Minimal WebAssembly subset interpreter",
      "Windowed desktop with 14 apps",
      "Structured-data shell",
    ],
    links: {
      github: "https://github.com/abhicodesnow/AetherOS",
    },
    accent: "var(--color-aetheros)",
  },
];

export const projectById = Object.fromEntries(projects.map((p) => [p.id, p])) as Record<Project["id"], Project>;
