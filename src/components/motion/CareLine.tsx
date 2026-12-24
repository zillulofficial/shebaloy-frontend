import { cn } from "@/lib/utils";

const SHAPES = {
  /** Under a key word. */
  under: { box: "0 0 300 20", path: "M4 14C80 2 210 2 296 10", width: 7 },
  /** One pulse on a straight line, between steps. */
  pulse: { box: "0 0 600 120", path: "M4 70h210l20-13 15 13h24l18-58 28 100 20-56 13 14h244", width: 5 },
};

type Props = { shape?: keyof typeof SHAPES; onScroll?: boolean; className?: string };

/** The coral line that is the signature of the site. Never put it beside patient data. */
export function CareLine({ shape = "under", onScroll = false, className }: Props) {
  const { box, path, width } = SHAPES[shape];
  return (
    <svg viewBox={box} preserveAspectRatio="none" className={cn("overflow-visible", className)} aria-hidden>
      <path d={path} pathLength={1} fill="none" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" className={cn("stroke-coral", onScroll ? "draw-on-scroll" : "draw")} />
    </svg>
  );
}
