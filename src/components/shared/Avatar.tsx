import { cn } from "@/lib/utils";
import { initials } from "@/src/lib/format";

export function Avatar({ name, photo, className }: { name: string; photo?: string; className?: string }) {
  // The name is always written next to it, so the photo needs no text of its own
  // eslint-disable-next-line @next/next/no-img-element
  if (photo) return <img src={photo} alt="" className={cn("size-10 shrink-0 rounded-full object-cover", className)} />;
  return (
    <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-display text-sm font-semibold text-secondary-foreground", className)}>
      {initials(name)}
    </span>
  );
}

/** A name with a second line under it, used in tables and lists. */
export function Person({ name, photo, detail }: { name: string; photo?: string; detail?: React.ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Avatar name={name} photo={photo} className="size-9" />
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        {detail && <span className="block truncate text-sm text-muted-foreground">{detail}</span>}
      </span>
    </span>
  );
}
