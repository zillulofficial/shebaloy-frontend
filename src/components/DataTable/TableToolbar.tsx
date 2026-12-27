"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, type Option } from "@/src/components/forms/Field";

type Filter = { label: string; value: string; options: Option[]; onChange: (value: string) => void };
type Props = { search?: { value: string; placeholder: string; onChange: (value: string) => void }; filters?: Filter[]; children?: React.ReactNode };

export function TableToolbar({ search, filters = [], children }: Props) {
  return (
    <div className="mb-5 flex flex-wrap gap-3">
      {search && (
        <div className="relative min-w-56 flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" aria-label={search.placeholder} placeholder={search.placeholder} value={search.value} onChange={(e) => search.onChange(e.target.value)} className="bg-card pl-9" />
        </div>
      )}
      {filters.map((f) => (
        <Select key={f.label} aria-label={f.label} value={f.value} options={[{ value: "", label: f.label }, ...f.options]} onChange={(e) => f.onChange(e.target.value)} className="w-auto max-w-full" />
      ))}
      {children}
    </div>
  );
}
