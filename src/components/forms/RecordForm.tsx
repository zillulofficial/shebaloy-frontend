"use client";

import { isAxiosError } from "axios";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toPaisa, toTaka } from "@/src/lib/format";
import { Field, type FieldConfig } from "./Field";

type Values = Record<string, string | boolean>;
type Props = {
  fields: FieldConfig[];
  /** The record being edited, or starting values. Money comes in as paisa. */
  initial?: object;
  submitLabel: string;
  pending: boolean;
  error?: unknown;
  /** Gets numbers for number fields and paisa for money fields. */
  onSubmit: (values: Record<string, string | number | boolean>) => void;
  footer?: (submit: React.ReactNode) => React.ReactNode;
};

const start = (fields: FieldConfig[], initial: Record<string, unknown>): Values =>
  Object.fromEntries(
    fields.map(({ name, type }) => {
      const value = initial[name];
      if (type === "checkbox") return [name, Boolean(value)];
      if (type === "money" && typeof value === "number") return [name, toTaka(value)];
      // A populated reference, like departmentId: { _id, name }
      if (value && typeof value === "object" && "_id" in value) return [name, String(value._id)];
      return [name, value === undefined || value === null ? "" : String(value)];
    }),
  );

/** Field errors sent by the backend, by field name. */
function fieldErrors(error: unknown): Record<string, string> {
  if (!isAxiosError(error)) return {};
  const details = error.response?.data?.details as Record<string, string[]> | undefined;
  return Object.fromEntries(Object.entries(details ?? {}).flatMap(([name, list]) => (Array.isArray(list) && list[0] ? [[name, list[0]]] : [])));
}

/** Builds a whole form from a list of fields. Every add and edit form in the app uses it. */
export function RecordForm({ fields, initial = {}, submitLabel, pending, error, onSubmit, footer }: Props) {
  const [values, setValues] = useState(() => start(fields, initial as Record<string, unknown>));
  const errors = fieldErrors(error);
  const submit = (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : submitLabel}
    </Button>
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(
          Object.fromEntries(
            fields.map(({ name, type }) => {
              const value = values[name] ?? "";
              if (type === "money") return [name, toPaisa(String(value))];
              if (type === "number") return [name, Number(value)];
              return [name, typeof value === "string" ? value.trim() : value];
            }),
          ),
        );
      }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <Field key={field.name} field={field} value={values[field.name] ?? ""} error={errors[field.name]} onChange={(value) => setValues((v) => ({ ...v, [field.name]: value }))} />
        ))}
      </div>
      {footer ? footer(submit) : <div className="mt-5">{submit}</div>}
    </form>
  );
}
