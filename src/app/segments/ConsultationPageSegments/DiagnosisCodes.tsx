"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { careService } from "@/src/apiservice/careService";
import { useDebounce } from "@/src/hooks/useDebounce";
import type { DiagnosisCode } from "@/src/types/care.types";

const CODE = /^[A-Z]\d{2}(\.\d{1,2})?$/;

/** ICD-10 codes beside the written diagnosis. Search by name, or type a code. */
export function DiagnosisCodes({ codes, onChange }: { codes: DiagnosisCode[]; onChange: (codes: DiagnosisCode[]) => void }) {
  const id = useId();
  const [text, setText] = useState("");
  const search = useDebounce(text.trim(), 200);
  const { data = [] } = useQuery({ queryKey: ["icd10", search], queryFn: () => careService.diagnosisCodes(search), enabled: search.length > 1, staleTime: Infinity, placeholderData: keepPreviousData });
  const typed = text.trim().toUpperCase();
  const found = search.length > 1 ? data.filter((d) => !codes.some((c) => c.code === d.code)) : [];
  // A code that isn't in our short list is still allowed
  const own = CODE.test(typed) && search.toUpperCase() === typed && !data.some((d) => d.code === typed) && !codes.some((c) => c.code === typed);
  const options = own ? [...found, { code: typed, title: "Not in our list" }] : found;
  const add = (code: DiagnosisCode) => {
    onChange([...codes, code]);
    setText("");
  };

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        ICD-10 codes <span className="font-normal text-muted-foreground">(optional, for reports)</span>
      </label>
      {codes.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {codes.map((c) => (
            <li key={c.code} className="flex max-w-full items-center gap-2 rounded-full bg-secondary py-1 pr-1 pl-3 text-sm text-secondary-foreground">
              <span className="truncate">
                <span className="font-semibold">{c.code}</span> {c.title}
              </span>
              <button type="button" aria-label={`Remove ${c.code}`} onClick={() => onChange(codes.filter((x) => x.code !== c.code))} className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-card">
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {codes.length < 10 && (
        <Input
          id={id}
          value={text}
          maxLength={60}
          autoComplete="off"
          placeholder="Search dengue, or type A97.0"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (options[0]) add(options[0]);
          }}
          className="mt-2"
        />
      )}
      {options.length > 0 && (
        <ul aria-label="Matching codes" className="mt-2 max-h-60 divide-y overflow-y-auto rounded-lg border">
          {options.map((c) => (
            <li key={c.code}>
              <button type="button" onClick={() => add(c)} className="flex w-full gap-3 px-3 py-2 text-left text-sm hover:bg-secondary">
                <span className="w-14 shrink-0 font-semibold tabular-nums">{c.code}</span>
                {c.title}
              </button>
            </li>
          ))}
        </ul>
      )}
      {search.length > 1 && search === text.trim() && !options.length && <p className="mt-2 text-sm text-muted-foreground">No match in the short list. You can type the code itself, like M54.5.</p>}
    </div>
  );
}
