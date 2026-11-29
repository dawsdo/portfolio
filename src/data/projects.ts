// Single source of truth for which case studies exist and their display order.
// Each slug must have a matching content/projects/<slug>.json and .mdx.
export const PROJECT_SLUGS = ["collision-cv", "seizure-diary", "cloud-files", "drone"] as const;
export type ProjectSlug = (typeof PROJECT_SLUGS)[number];
