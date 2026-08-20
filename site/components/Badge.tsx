export default function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "primary";
}) {
  const tones: Record<string, string> = {
    neutral:
      "bg-[var(--color-paper)] text-[var(--color-ink-muted)] border-[var(--color-border-strong)]",
    accent: "bg-[var(--color-accent-50)] text-[var(--color-accent-600)] border-transparent",
    primary: "bg-[var(--color-primary-50)] text-[var(--color-primary-700)] border-transparent",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
