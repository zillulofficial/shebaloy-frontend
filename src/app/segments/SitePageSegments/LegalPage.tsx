import type { LegalText } from "@/src/content/legal";
import { PageTop } from "./Band";

export function LegalPage({ text: { title, intro, sections } }: { text: LegalText }) {
  return (
    <>
      <PageTop title={title} text={intro} />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="max-w-2xl space-y-8 text-[1rem] leading-relaxed">
          {sections.map(([heading, points]) => (
            <section key={heading}>
              <h2 className="mb-2 text-xl font-semibold">{heading}</h2>
              {points.length === 1 ? (
                <p>{points[0]}</p>
              ) : (
                <ul className="list-disc space-y-1.5 pl-5 marker:text-primary">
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
