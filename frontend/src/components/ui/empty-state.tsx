export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[8px] border border-dashed border-[var(--border)] bg-white p-8 text-center">
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">{text}</p>
    </div>
  );
}

