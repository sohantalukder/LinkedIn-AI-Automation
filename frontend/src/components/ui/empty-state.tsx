export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[8px] border border-dashed border-[var(--border-strong)] bg-[var(--surface-base)] px-5 py-10 text-center shadow-[var(--shadow-sm)]">
      <div className="mx-auto mb-4 h-1.5 w-16 rounded-[8px] bg-[var(--primary)]" />
      <h3 className="text-xl font-black text-[var(--text-strong)]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--text-muted)]">{text}</p>
    </div>
  );
}
