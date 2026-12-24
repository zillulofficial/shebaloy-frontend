import { cn } from "@/lib/utils";

type Props = { title?: string; text?: string; action?: React.ReactNode; tinted?: boolean; children: React.ReactNode };

/** One full-width part of a public page. Tinted and white bands take turns. */
export function Band({ title, text, action, tinted, children }: Props) {
  return (
    <section className={cn(tinted && "bg-secondary")}>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 lg:py-20">
        {title && (
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-balance">{title}</h2>
              {text && <p className="mt-2 text-lg text-muted-foreground">{text}</p>}
            </div>
            {action}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/** The top of every page except the front page. */
export function PageTop({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:py-16">
        <h1 className="text-4xl font-bold tracking-tight text-balance">{title}</h1>
        {text && <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{text}</p>}
        {children}
      </div>
    </div>
  );
}
