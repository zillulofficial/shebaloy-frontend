import { cn } from "@/lib/utils";

/** A house with a medical cross for a door: "Shebaloy" means house of care. */
export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden>
        <path d="M20 3 37 16.5V32a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V16.5L20 3Z" className={light ? "fill-white" : "fill-primary"} />
        <path d="M17.2 14.5h5.6v5.7h5.7v5.6h-5.7v5.7h-5.6v-5.7h-5.7v-5.6h5.7v-5.7Z" className={light ? "fill-deep" : "fill-white"} />
      </svg>
      <span className={cn("font-display text-2xl leading-none font-bold tracking-tight", light ? "text-white" : "text-deep")}>Shebaloy</span>
    </span>
  );
}
