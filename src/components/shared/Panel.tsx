import { cn } from "@/lib/utils";

type Props = { id?: string; title?: string; description?: string; action?: React.ReactNode; className?: string; bodyClassName?: string; children: React.ReactNode };

export function Panel({ id, title, description, action, className, bodyClassName, children }: Props) {
  return (
    <section id={id} className={cn("min-w-0 rounded-2xl bg-card shadow-card", className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-6">
          <div>
            {title && <h2 className="text-lg leading-snug font-semibold tracking-normal text-foreground">{title}</h2>}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={cn("p-4 sm:p-6", bodyClassName)}>{children}</div>
    </section>
  );
}
