import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]/90 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--color-primary-600)] text-sm font-bold text-white">
            F
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-[var(--color-ink)]">
            Free Legal Templates
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-[var(--color-ink-muted)]">
          <Link href="/#templates" className="hover:text-[var(--color-ink)]">
            Templates
          </Link>
          <Link href="/#how-it-works" className="hover:text-[var(--color-ink)]">
            How it works
          </Link>
          <Link href="/#faq" className="hover:text-[var(--color-ink)]">
            FAQ
          </Link>
          <Link
            href="/#templates"
            className="rounded-full bg-[var(--color-ink)] px-4 py-2 text-white hover:bg-black"
          >
            Browse templates
          </Link>
        </nav>
      </div>
    </header>
  );
}
