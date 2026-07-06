// Single source of truth for Dawson's stack — used by the Stack marquee (src/components/Stack.tsx)
// and injected into the chatbot's system prompt (src/app/api/chat/route.ts) so the two never drift.

export const LANGUAGES = [
  "Python",
  "TypeScript",
  "Go",
  "OCaml",
  "C++",
  "Java",
  "SQL",
  "HTML/CSS",
];

export const FRAMEWORKS_AND_TOOLS = [
  "React",
  "Next.js",
  "Flask",
  "AWS",
  "Docker",
  "PostgreSQL",
  "Prisma",
  "YOLOv8",
  "OpenCV",
  "Pandas",
];
