import { ViewTransition } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/src/components/motion/Reveal";
import type { FieldColor } from "@/src/lib/departmentIcons";

type Props = { title?: string; text?: string; action?: React.ReactNode; tinted?: boolean; split?: boolean; slim?: boolean; children: React.ReactNode };

/** One full-width part of a public page. Tinted and white bands take turns. With split, the title stands beside the content. Only the title rises: prices and times inside must appear at once. */
export function Band({ title, text, action, tinted, split, slim, children }: Props) {
  return (
    <section className={cn(tinted && "bg-secondary")}>
      <div className={cn("mx-auto max-w-7xl px-4 sm:px-8", slim ? "py-10 lg:py-14" : "py-18 lg:py-28", split && "lg:grid lg:grid-cols-[2fr_3fr] lg:gap-20")}>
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

type TopProps = { title: string; text?: string; color?: FieldColor; /** The same name as on the tile that was clicked, which then grows into this. */ name?: string; slim?: boolean; children?: React.ReactNode };

/** The top of every page except the front page. */
export function PageTop({ title, text, color, name, slim, children }: TopProps) {
  const top = (
    <div className="relative isolate overflow-hidden bg-secondary text-ink" style={color && { background: color.field, color: color.text }}>
      <span className="absolute -right-24 -bottom-64 -z-10 size-[34rem] rounded-full bg-white/45" />
      <span className="absolute -top-40 right-[30%] -z-10 size-80 rounded-full bg-white/30" />
      <div className={cn("mx-auto max-w-7xl px-4 sm:px-8", slim ? "pt-28 pb-8 lg:pt-32 lg:pb-10" : "pt-32 pb-14 lg:pt-44 lg:pb-24")}>
        <h1 className="text-section font-extrabold">{title}</h1>
        {text && <p className="mt-3.5 max-w-2xl text-lg opacity-85">{text}</p>}
        {children}
      </div>
    </div>
  );
  return name ? (
    <ViewTransition name={name} share="morph" default="none">
      {top}
    </ViewTransition>
  ) : (
    top
  );
}
