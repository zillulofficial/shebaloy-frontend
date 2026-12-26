"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type Option = { value: string; label: string };

/** A native select: it opens the phone's own picker, and works with a keyboard and screen readers. */
export function Select({ options, className, ...props }: React.ComponentProps<"select"> & { options: Option[] }) {
  return (
    <select {...props} className={cn("h-10 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-[1rem] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60 md:text-base", className)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export type FieldConfig = {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "date" | "number" | "money" | "password" | "textarea" | "select" | "checkbox";
  options?: Option[];
  required?: boolean;
  hint?: string;
  placeholder?: string;
  wide?: boolean;
  min?: string | number;
  max?: string | number;
  autoComplete?: string;
};
type Props = { field: FieldConfig; value: string | boolean; error?: string; onChange: (value: string | boolean) => void };

export function Field({ field, value, error, onChange }: Props) {
  const id = useId();
  const { type = "text", hint, options = [] } = field;
  const note = error ?? hint;
  const shared = { id, name: field.name, required: field.required, "aria-invalid": Boolean(error) || undefined, "aria-describedby": note ? `${id}-note` : undefined };

  if (type === "checkbox")
    return (
      <label className="flex items-start gap-3 rounded-lg border border-input p-3 sm:col-span-2">
        <input {...shared} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 accent-primary" />
        <span>
          <span className="block font-medium">{field.label}</span>
          {note && <span id={`${id}-note`} className="text-sm text-muted-foreground">{note}</span>}
        </span>
      </label>
    );

  const control = { ...shared, value: String(value), placeholder: field.placeholder, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  return (
    <div className={cn("grid content-start gap-1.5", (field.wide || type === "textarea") && "sm:col-span-2")}>
      <label htmlFor={id} className="text-sm font-medium">
        {field.label}
        {!field.required && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {type === "textarea" ? (
        <Textarea {...control} />
      ) : type === "select" ? (
        <Select {...control} options={field.required ? [{ value: "", label: "Choose" }, ...options] : [{ value: "", label: "Not set" }, ...options]} />
      ) : (
        <Input {...control} type={type === "money" ? "number" : type} inputMode={type === "money" ? "decimal" : undefined} step={type === "money" ? "0.01" : undefined} min={type === "money" ? 0 : field.min} max={field.max} autoComplete={field.autoComplete ?? "off"} />
      )}
      {note && (
        <p key={note} id={`${id}-note`} className={cn("text-sm", error ? "staff-in text-destructive" : "text-muted-foreground")}>
          {note}
        </p>
      )}
    </div>
  );
}
