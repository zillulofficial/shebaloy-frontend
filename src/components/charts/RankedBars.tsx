/** Horizontal bars, largest first, each with its own label and value. */
export function RankedBars({ items, format = String }: { items: { name: string; value: number }[]; format?: (value: number) => string }) {
  const top = Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <p className="py-6 text-center text-muted-foreground">Nothing in this period.</p>;
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.name}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate">{item.name}</span>
            <span className="font-semibold tabular-nums">{format(item.value)}</span>
          </div>
          <div className="h-2 rounded-r-sm bg-muted">
            <div className="h-full rounded-r-sm bg-primary" style={{ width: `${Math.max(0, item.value / top) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
