import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import catalogData from "@/content/catalog.json";

export type DownloadFormat = "docx" | "md";

export type TemplateMeta = {
  slug: string;
  title: string;
  category: string;
  tagline: string;
  shortDescription: string;
  longDescription: string;
  useCases: string[];
  seoTitle: string;
  seoDescription: string;
  wordCount: number;
  formats: DownloadFormat[];
};

const CONTENT_DIR = join(process.cwd(), "content");

// Fixed display order for categories on the homepage; anything not listed
// here (there shouldn't be anything) sorts after, alphabetically.
const CATEGORY_ORDER = ["Contracts", "NDAs", "HR & People", "Privacy & Compliance"];

export function getAllTemplates(): TemplateMeta[] {
  return catalogData as TemplateMeta[];
}

export function getTemplateBySlug(slug: string): TemplateMeta | undefined {
  return getAllTemplates().find((t) => t.slug === slug);
}

export function getCategories(): string[] {
  const present = new Set(getAllTemplates().map((t) => t.category));
  const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
  const rest = [...present].filter((c) => !CATEGORY_ORDER.includes(c)).sort();
  return [...ordered, ...rest];
}

export function getTemplateMarkdown(slug: string): string {
  const path = join(CONTENT_DIR, "templates", slug, "template.md");
  return readFileSync(path, "utf-8");
}

// Templates whose numbered clauses run together without blank lines (no
// `\n\n` at all — see docx-originals' list-item conversion) previously broke
// the old block-based truncation: with a single giant "block", the preview
// included the ENTIRE document before any email was captured. This is
// capped by absolute character count instead, with a preference for cutting
// on a paragraph or line boundary when one exists nearby, so the gate can
// never be bypassed by a document's formatting.
const PREVIEW_HARD_MAX_CHARS = 1400;
const PREVIEW_MIN_CHARS = 700;

/**
 * Returns a lead-in slice of the template, plus whether content was
 * actually cut off. Every template in this repo is well over
 * PREVIEW_HARD_MAX_CHARS, so truncated is effectively always true.
 */
export function getTemplatePreview(slug: string): { preview: string; truncated: boolean } {
  const full = getTemplateMarkdown(slug);
  if (full.length <= PREVIEW_HARD_MAX_CHARS) {
    return { preview: full, truncated: false };
  }

  const window = full.slice(0, PREVIEW_HARD_MAX_CHARS);
  const paragraphCut = window.lastIndexOf("\n\n");
  const lineCut = window.lastIndexOf("\n");
  const cutAt =
    paragraphCut >= PREVIEW_MIN_CHARS
      ? paragraphCut
      : lineCut >= PREVIEW_MIN_CHARS
        ? lineCut
        : PREVIEW_HARD_MAX_CHARS;

  return { preview: full.slice(0, cutAt).trimEnd(), truncated: true };
}

export function getRelatedTemplates(slug: string, limit = 3): TemplateMeta[] {
  const current = getTemplateBySlug(slug);
  if (!current) return [];
  const sameCategory = getAllTemplates().filter(
    (t) => t.slug !== slug && t.category === current.category
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
  const others = getAllTemplates().filter(
    (t) => t.slug !== slug && t.category !== current.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}
