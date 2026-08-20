"use client";

import { useMemo, useState } from "react";
import TemplateCard from "@/components/TemplateCard";
import type { TemplateMeta } from "@/lib/catalog";

const ALL = "All";

export default function TemplateCatalog({
  templates,
  categories,
}: {
  templates: TemplateMeta[];
  categories: string[];
}) {
  const [active, setActive] = useState<string>(ALL);

  const filtered = useMemo(
    () => (active === ALL ? templates : templates.filter((t) => t.category === active)),
    [active, templates]
  );

  const chips = [ALL, ...categories];

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => setActive(chip)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              active === chip
                ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-white"
                : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
            }`}
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((template) => (
          <TemplateCard key={template.slug} template={template} />
        ))}
      </div>
    </div>
  );
}
