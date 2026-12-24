import { cn } from "@/lib/utils";
import { initials } from "@/src/lib/format";

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-display text-sm font-semibold text-secondary-foreground", className)}>
      {initials(name)}
    </span>
  );
}

/** A name with a second line under it, used in tables and lists. */
export function Person({ name, detail }: { name: string; detail?: React.ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Avatar name={name} className="size-9" />
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        {detail && <span className="block truncate text-sm text-muted-foreground">{detail}</span>}
      </span>
    </span>
  );
}
