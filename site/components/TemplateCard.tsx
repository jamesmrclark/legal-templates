import Link from "next/link";
import Badge from "@/components/Badge";
import type { TemplateMeta } from "@/lib/catalog";

export default function TemplateCard({ template }: { template: TemplateMeta }) {
  return (
    <Link
      href={`/templates/${template.slug}`}
      className="group flex flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]"
    >
      <div className="flex items-center justify-between">
        <Badge tone="neutral">{template.category}</Badge>
        <Badge tone="accent">Free</Badge>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-[var(--color-ink)]">
        {template.title}
      </h3>
      <p className="mt-1 text-sm font-medium text-[var(--color-primary-600)]">
        {template.tagline}
      </p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--color-ink-muted)]">
        {template.shortDescription}
      </p>
      <div className="mt-5 flex items-center justify-between text-xs text-[var(--color-ink-faint)]">
        <span>{template.wordCount.toLocaleString()} words</span>
        <span className="font-medium text-[var(--color-ink)] group-hover:underline">
          Preview &amp; download &rarr;
        </span>
      </div>
    </Link>
  );
}
