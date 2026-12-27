import { cn } from "@/lib/utils";

const WIDTH = 72;
const HEIGHT = 28;
const EDGE = 4;

/** The shape of the last days beside a number. The text of the tile says the same in words. */
export function Sparkline({ values, light, grow }: { values: number[]; light?: boolean; grow?: boolean }) {
  const top = Math.max(...values);
  const low = Math.min(...values);
  const points = values.map((v, i) => [EDGE + (i / (values.length - 1)) * (WIDTH - 2 * EDGE), top === low ? HEIGHT / 2 : HEIGHT - EDGE - ((v - low) / (top - low)) * (HEIGHT - 2 * EDGE)] as const);
  const [x, y] = points.at(-1)!;
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width={WIDTH} height={HEIGHT} aria-hidden className="shrink-0 max-sm:hidden">
      <polyline points={points.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" pathLength={1} className={cn(light ? "stroke-mint" : "stroke-teal", grow && "draw")} />
      <circle cx={x} cy={y} r={3.5} strokeWidth={1.5} className={light ? "fill-white stroke-primary" : "fill-primary stroke-card"} />
    </svg>
  );
}
