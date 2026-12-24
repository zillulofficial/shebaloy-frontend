"use client";

import { messageService } from "@/src/apiservice/messageService";
import type { FieldConfig } from "@/src/components/forms/Field";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { DrawnTick } from "@/src/components/motion/DrawnTick";
import { useAction } from "@/src/hooks/useAction";

const fields: FieldConfig[] = [
  { name: "name", label: "Your name", required: true, autoComplete: "name" },
  { name: "phone", label: "Mobile number", type: "tel", required: true, autoComplete: "tel", hint: "We call you back on this number." },
  { name: "message", label: "Message", type: "textarea", required: true, hint: "Please leave out medical details. Tell those to your doctor." },
];

export function ContactForm() {
  const send = useAction(messageService.send);
  if (send.isSuccess)
    return (
      <div role="status" className="grid justify-items-center gap-2 py-6 text-center">
        <DrawnTick className="mb-3" />
        <p className="text-lg font-semibold">Thank you. Your message has arrived.</p>
        <p>The hospital will call you back.</p>
      </div>
    );
  return <RecordForm fields={fields} submitLabel="Send message" pending={send.isPending} error={send.error} onSubmit={(v) => send.mutate(v as Parameters<typeof messageService.send>[0])} />;
}
