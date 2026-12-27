import { Plus } from "lucide-react";
import { FAQ } from "@/src/content/faq";

export function Questions() {
  return (
    <div className="divide-y border-y">
      {FAQ.map(([question, answer]) => (
        <details key={question} className="smooth-details group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg font-bold text-ink sm:text-xl [&::-webkit-details-marker]:hidden">
            {question}
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-primary transition-transform duration-move ease-pop group-open:rotate-45">
              <Plus className="size-5" aria-hidden />
            </span>
          </summary>
          <p className="max-w-[60ch] pb-6 text-[1rem] leading-relaxed text-muted-foreground">{answer}</p>
        </details>
      ))}
    </div>
  );
}
