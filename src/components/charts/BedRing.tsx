const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

/** Beds in use as a ring, with the numbers in the middle. */
export function BedRing({ used, total }: { used: number; total: number }) {
  const share = total ? Math.min(1, used / total) : 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative size-36 shrink-0">
        <svg viewBox="0 0 128 128" className="size-full -rotate-90" fill="none" strokeWidth={14} aria-hidden>
          <circle cx={64} cy={64} r={RADIUS} className="stroke-secondary" />
          {share > 0 && <circle cx={64} cy={64} r={RADIUS} strokeDasharray={`${share * LENGTH} ${LENGTH}`} className="stroke-primary transition-[stroke-dasharray] duration-quick" />}
        </svg>
        <p className="absolute inset-0 grid place-content-center text-center">
          <span className="font-display text-3xl leading-none font-bold text-ink tabular-nums">{used}</span>
          <span className="mt-1 text-sm text-muted-foreground">of {total}</span>
        </p>
      </div>
      <dl className="space-y-2">
        <div className="flex items-center gap-2">
          <dt className="flex items-center gap-2"><span className="size-3 rounded-full bg-primary" aria-hidden />In use</dt>
          <dd className="font-semibold tabular-nums">{used}</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="flex items-center gap-2"><span className="size-3 rounded-full bg-secondary ring-1 ring-primary/30" aria-hidden />Free</dt>
          <dd className="font-semibold tabular-nums">{total - used}</dd>
        </div>
      </dl>
    </div>
  );
}
