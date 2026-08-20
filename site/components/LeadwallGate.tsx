"use client";

import { useEffect, useState, type FormEvent } from "react";
import TemplateBody from "@/components/TemplateBody";
import type { DownloadFormat } from "@/lib/catalog";

type Status = "locked" | "form" | "submitting" | "loadingFull" | "unlocked" | "loadFailed";

const FORMAT_LABELS: Record<DownloadFormat, string> = {
  docx: "Download .docx",
  md: "Download .md",
};

export default function LeadwallGate({
  slug,
  previewMarkdown,
  previewTruncated,
  alreadyUnlocked,
  formats,
}: {
  slug: string;
  previewMarkdown: string;
  previewTruncated: boolean;
  alreadyUnlocked: boolean;
  formats: DownloadFormat[];
}) {
  const [status, setStatus] = useState<Status>(alreadyUnlocked ? "loadingFull" : "locked");
  const [fullMarkdown, setFullMarkdown] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [hpNotes, setHpNotes] = useState(""); // honeypot

  async function fetchFull(): Promise<string | null> {
    const res = await fetch(`/api/templates/${slug}/full`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.markdown as string;
  }

  async function loadFull() {
    const markdown = await fetchFull();
    if (markdown === null) {
      setStatus("loadFailed");
    } else {
      setFullMarkdown(markdown);
      setStatus("unlocked");
    }
  }

  useEffect(() => {
    if (!alreadyUnlocked) return;

    let cancelled = false;
    fetchFull()
      .catch(() => null)
      .then((markdown) => {
        if (cancelled) return;
        if (markdown === null) {
          setStatus("loadFailed");
        } else {
          setFullMarkdown(markdown);
          setStatus("unlocked");
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus("submitting");

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: name || undefined,
          company: company || undefined,
          templateSlug: slug,
          hp_notes: hpNotes,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Something went wrong. Please try again.");
        setStatus("form");
        return;
      }

      setStatus("loadingFull");
      await loadFull();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setStatus("form");
    }
  }

  if (status === "unlocked" && fullMarkdown) {
    return (
      <div>
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--color-accent-500)]/30 bg-[var(--color-accent-50)] px-4 py-3">
          <span className="text-sm font-medium text-[var(--color-accent-600)]">
            Unlocked — full template below
          </span>
          <div className="ml-auto flex flex-wrap gap-2">
            {formats.map((format) => (
              <a
                key={format}
                href={`/api/templates/${slug}/download?format=${format}`}
                className="rounded-full bg-[var(--color-ink)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-black"
              >
                {FORMAT_LABELS[format]}
              </a>
            ))}
          </div>
        </div>
        <TemplateBody markdown={fullMarkdown} />
      </div>
    );
  }

  return (
    <div className="relative">
      <div className={status === "locked" ? "max-h-[560px] overflow-hidden" : ""}>
        <TemplateBody markdown={previewMarkdown} />
      </div>

      {status === "locked" && previewTruncated && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[var(--color-paper)] via-[var(--color-paper)]/95 to-transparent" />
      )}

      <div
        className={
          status === "locked"
            ? "relative -mt-24 flex flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-8 text-center shadow-[var(--shadow-card-hover)]"
            : "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-8 shadow-[var(--shadow-card-hover)]"
        }
      >
        {status === "locked" && (
          <>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-primary-50)] text-[var(--color-primary-600)]">
              🔒
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[var(--color-ink)]">
              Unlock the full template — it&apos;s free
            </h3>
            <p className="mt-1.5 max-w-sm text-sm text-[var(--color-ink-muted)]">
              Enter your email to read the rest of the document and download an
              editable Word file. Takes 10 seconds.
            </p>
            <button
              type="button"
              onClick={() => setStatus("form")}
              className="mt-5 rounded-full bg-[var(--color-primary-600)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-700)]"
            >
              Unlock full template
            </button>
          </>
        )}

        {(status === "form" || status === "submitting") && (
          <form onSubmit={handleSubmit} className="w-full max-w-sm text-left">
            <h3 className="text-lg font-semibold text-[var(--color-ink)]">
              Unlock the full template
            </h3>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              We&apos;ll email you occasional related resources. Unsubscribe anytime.
            </p>

            <label className="mt-4 block text-sm font-medium text-[var(--color-ink)]">
              Work email
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-primary-500)]"
              />
            </label>

            <label className="mt-3 block text-sm font-medium text-[var(--color-ink)]">
              Name <span className="font-normal text-[var(--color-ink-faint)]">(optional)</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-primary-500)]"
              />
            </label>

            <label className="mt-3 block text-sm font-medium text-[var(--color-ink)]">
              Company{" "}
              <span className="font-normal text-[var(--color-ink-faint)]">(optional)</span>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-primary-500)]"
              />
            </label>

            <input
              type="text"
              name="hp_notes"
              value={hpNotes}
              onChange={(e) => setHpNotes(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            {error && <p className="mt-3 text-sm text-[var(--color-danger-500)]">{error}</p>}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="mt-5 w-full rounded-full bg-[var(--color-primary-600)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-700)] disabled:opacity-60"
            >
              {status === "submitting" ? "Unlocking…" : "Unlock full template"}
            </button>
          </form>
        )}

        {status === "loadingFull" && (
          <p className="text-sm text-[var(--color-ink-muted)]">Unlocking your template…</p>
        )}

        {status === "loadFailed" && (
          <>
            <p className="text-sm text-[var(--color-danger-500)]">
              We couldn&apos;t load the full template. Please try again.
            </p>
            <button
              type="button"
              onClick={() => setStatus("locked")}
              className="mt-3 rounded-full border border-[var(--color-border-strong)] px-5 py-2 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)]"
            >
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
