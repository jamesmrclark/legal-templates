import Link from "next/link";
import { getAllTemplates } from "@/lib/catalog";

export default function Footer() {
  const templates = getAllTemplates();

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--color-primary-600)] text-sm font-bold text-white">
                F
              </span>
              <span className="text-[15px] font-semibold text-[var(--color-ink)]">
                Free Legal Templates
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Attorney-drafted legal templates for startups, free to preview and
              download. Built on templates originally released under CC0 1.0 by
              the attorneys at{" "}
              <a
                href="https://general.legal"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--color-border-strong)] underline-offset-2 hover:text-[var(--color-ink)]"
              >
                General Legal
              </a>
              .
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-faint)]">
              Templates
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-muted)]">
              {templates.slice(0, 6).map((t) => (
                <li key={t.slug}>
                  <Link href={`/templates/${t.slug}`} className="hover:text-[var(--color-ink)]">
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-faint)]">
              More templates
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-muted)]">
              {templates.slice(6, 12).map((t) => (
                <li key={t.slug}>
                  <Link href={`/templates/${t.slug}`} className="hover:text-[var(--color-ink)]">
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-ink-faint)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} Free Legal Templates. Templates released
            under{" "}
            <a
              href="https://creativecommons.org/publicdomain/zero/1.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[var(--color-ink-muted)]"
            >
              CC0 1.0
            </a>{" "}
            — free for any purpose, no attribution required.
          </p>
          <p>
            These templates are not legal advice. Consult a lawyer for your
            specific situation.
          </p>
        </div>
      </div>
    </footer>
  );
}
