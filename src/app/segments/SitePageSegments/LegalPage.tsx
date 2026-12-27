import type { LegalText } from "@/src/content/legal";
import { PageTop } from "./Band";

const idOf = (heading: string) => heading.toLowerCase().replace(/[^a-z]+/g, "-");

/** A readable column with a contents list. No effects. */
export function LegalPage({ text: { title, intro, sections } }: { text: LegalText }) {
  return (
    <>
      <PageTop title={title} text={intro} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 lg:grid-cols-[16rem_1fr] lg:gap-20 lg:py-20">
        <nav aria-label="On this page" className="h-fit rounded-3xl bg-background p-6 lg:sticky lg:top-28">
          <h2 className="mb-3 font-bold text-ink">On this page</h2>
          <ul className="space-y-2">
            {sections.map(([heading]) => (
              <li key={heading}>
                <a href={`#${idOf(heading)}`} className="text-primary hover:underline">{heading}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-2xl space-y-10 text-[1.0625rem] leading-relaxed">
          {sections.map(([heading, points]) => (
            <section key={heading} id={idOf(heading)} className="scroll-mt-28">
              <h2 className="mb-3 text-2xl font-bold text-ink">{heading}</h2>
              {points.length === 1 ? (
                <p>{points[0]}</p>
              ) : (
                <ul className="list-disc space-y-2 pl-5 marker:text-coral">
                  {points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
