import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Badge from "@/components/Badge";
import LeadwallGate from "@/components/LeadwallGate";
import TemplateCard from "@/components/TemplateCard";
import {
  getAllTemplates,
  getRelatedTemplates,
  getTemplateBySlug,
  getTemplatePreview,
} from "@/lib/catalog";
import { isUnlocked } from "@/lib/unlock";

export function generateStaticParams() {
  return getAllTemplates().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) return {};

  return {
    title: template.seoTitle,
    description: template.seoDescription,
    alternates: { canonical: `/templates/${template.slug}` },
    openGraph: {
      title: template.seoTitle,
      description: template.seoDescription,
    },
  };
}

export default async function TemplatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  if (!template) notFound();

  const { preview, truncated } = getTemplatePreview(slug);
  const unlocked = await isUnlocked();
  const related = getRelatedTemplates(slug);

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <nav className="text-sm text-[var(--color-ink-faint)]">
        <Link href="/" className="hover:text-[var(--color-ink-muted)]">
          Templates
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[var(--color-ink-muted)]">{template.title}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge tone="neutral">{template.category}</Badge>
        <Badge tone="accent">Free</Badge>
      </div>

      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
        {template.title}
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-[var(--color-ink-muted)]">
        {template.longDescription}
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <LeadwallGate
            slug={template.slug}
            previewMarkdown={preview}
            previewTruncated={truncated}
            alreadyUnlocked={unlocked}
            formats={template.formats}
          />
        </div>

        <aside className="space-y-8 lg:pt-1">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-ink-faint)]">
              Good for
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-muted)]">
              {template.useCases.map((useCase) => (
                <li key={useCase} className="flex gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary-500)]" />
                  {useCase}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-ink-muted)]">
            <p>
              <span className="font-semibold text-[var(--color-ink)]">
                {template.wordCount.toLocaleString()} words
              </span>{" "}
              &middot; free to preview and download &middot; not legal advice
            </p>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <div className="mt-16 border-t border-[var(--color-border)] pt-10">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--color-ink)]">
            Related templates
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {related.map((t) => (
              <TemplateCard key={t.slug} template={t} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
