import { cn } from "@/lib/utils";
import { Reveal } from "@/src/components/motion/Reveal";

type Props = { title?: string; text?: string; action?: React.ReactNode; tinted?: boolean; split?: boolean; children: React.ReactNode };

/** One full-width part of a public page. Tinted and white bands take turns. With split, the title stands beside the content. Only the title rises: prices and times inside must appear at once. */
export function Band({ title, text, action, tinted, split, children }: Props) {
  return (
    <section className={cn(tinted && "bg-secondary")}>
      <div className={cn("mx-auto max-w-7xl px-4 py-18 sm:px-8 lg:py-28", split && "lg:grid lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        {title && (
          <Reveal className={cn("mb-10 flex flex-wrap items-end justify-between gap-6", split && "lg:sticky lg:top-28 lg:self-start")}>
            <div className="max-w-2xl">
              <h2 className="text-section font-extrabold text-ink">{title}</h2>
              {text && <p className="mt-3.5 text-lg text-muted-foreground">{text}</p>}
            </div>
            {action}
          </Reveal>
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
      <div className="mx-auto max-w-7xl px-4 pt-32 pb-14 sm:px-8 lg:pt-40 lg:pb-20">
        <h1 className="text-section font-extrabold text-ink">{title}</h1>
        {text && <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{text}</p>}
        {children}
      </div>
    </div>
  );
}
