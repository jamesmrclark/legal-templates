import Link from "next/link";
import TemplateCatalog from "@/components/TemplateCatalog";
import { getAllTemplates, getCategories } from "@/lib/catalog";

const STEPS = [
  {
    title: "Pick a template",
    body: "Browse 12 attorney-drafted templates covering contracts, NDAs, HR, and privacy — filter by category to find the one you need.",
  },
  {
    title: "Preview it instantly",
    body: "Read a real preview of the document right in your browser before you commit to anything. No account required to look.",
  },
  {
    title: "Unlock and download",
    body: "Enter your email once to unlock the full text plus a Word (.docx) download you can edit and send today.",
  },
];

const FAQS = [
  {
    q: "Are these templates actually free?",
    a: "Yes. The templates are released under a CC0 1.0 public-domain license by the attorneys at General Legal, and this site doesn't charge for access. We ask for your email before unlocking the full document so we can follow up with related resources — that's the only \"cost.\"",
  },
  {
    q: "Do I need to create an account?",
    a: "No account or password — just an email address. Once you unlock one template, your browser stays unlocked for every other template on the site.",
  },
  {
    q: "Are these templates legal advice?",
    a: "No. They're a starting point drafted by attorneys for common startup situations, but every business is different. Have a lawyer review anything before you sign it.",
  },
  {
    q: "What formats can I download?",
    a: "Every template unlocks as a Microsoft Word (.docx) file you can edit directly, plus a plain-markdown version if you'd rather paste the text somewhere else.",
  },
  {
    q: "Can I use these for a commercial product?",
    a: "Yes. The underlying templates are CC0 — free for any purpose, commercial or not, without attribution.",
  },
];

export default function HomePage() {
  const templates = getAllTemplates();
  const categories = getCategories();

  return (
    <>
      <section className="border-b border-[var(--color-border)] bg-[linear-gradient(180deg,var(--color-primary-50)_0%,var(--color-paper)_65%)]">
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <span className="inline-flex items-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-ink-muted)]">
            12 attorney-drafted templates &middot; free forever
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-5xl">
            Legal templates your startup actually needs
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-[var(--color-ink-muted)]">
            Preview any contract, NDA, or policy right in your browser. Enter
            your email once to unlock the full document and download an
            editable Word file — no lawyer required to get started.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="#templates"
              className="rounded-full bg-[var(--color-ink)] px-6 py-3 text-sm font-semibold text-white hover:bg-black"
            >
              Browse all templates
            </Link>
            <Link
              href="#how-it-works"
              className="rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-6 py-3 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-ink)]"
            >
              How it works
            </Link>
          </div>
        </div>
      </section>

      <section id="templates" className="mx-auto max-w-6xl px-6 py-16 scroll-mt-20">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
            Browse the library
          </h2>
          <p className="mt-2 text-[var(--color-ink-muted)]">
            Contracts, NDAs, HR paperwork, and privacy documents — pick one to
            preview the full text for free.
          </p>
        </div>
        <TemplateCatalog templates={templates} categories={categories} />
      </section>

      <section
        id="how-it-works"
        className="border-y border-[var(--color-border)] bg-[var(--color-surface)] scroll-mt-20"
      >
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
            How it works
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title}>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-ink)] text-sm font-semibold text-white">
                  {i + 1}
                </div>
                <h3 className="mt-4 font-semibold text-[var(--color-ink)]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-6 py-16 scroll-mt-20">
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)]">
          Frequently asked questions
        </h2>
        <div className="mt-8 divide-y divide-[var(--color-border)]">
          {FAQS.map((faq) => (
            <details key={faq.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-[var(--color-ink)]">
                {faq.q}
                <span className="ml-4 text-[var(--color-ink-faint)] transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
