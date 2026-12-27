"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { messageService } from "@/src/apiservice/messageService";
import { DataTable, type Column } from "@/src/components/DataTable/DataTable";
import { TableToolbar } from "@/src/components/DataTable/TableToolbar";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { useAction } from "@/src/hooks/useAction";
import { useListState } from "@/src/hooks/useListState";
import { telLink } from "@/src/lib/contact";
import { formatMoment } from "@/src/lib/format";
import type { ContactMessage } from "@/src/types/site.types";

const columns: Column<ContactMessage>[] = [
  { header: "From", cell: (m) => <><span className="block font-semibold">{m.name}</span><a href={telLink(m.phone)} className="text-primary tabular-nums hover:underline">{m.phone}</a></> },
  { header: "Message", className: "w-1/2", cell: (m) => <span className="whitespace-pre-line">{m.message}</span> },
  { header: "Sent", cell: (m) => formatMoment(m.createdAt) },
  { header: "Answered by", cell: (m) => m.doneBy ?? "Nobody yet" },
];

export function MessageList() {
  const list = useListState({ done: "false" });
  const query = useQuery({ queryKey: ["messages", list.params], queryFn: () => messageService.list(list.params), placeholderData: keepPreviousData });
  const mark = useAction(messageService.setDone);
  return (
    <>
      <PageHeader title="Website messages" description="From the contact page. Call the person back, then mark the message as answered." />
      <Panel>
        <TableToolbar search={{ value: list.search, placeholder: "Search a name, number or word", onChange: list.setSearch }} filters={[{ label: "All messages", value: list.filters.done, options: [{ value: "false", label: "Open" }, { value: "true", label: "Answered" }], onChange: (v) => list.setFilter("done", v) }]} />
        <DataTable
          query={query}
          columns={columns}
          onPage={list.setPage}
          empty={{ title: "No messages here", text: "New messages from the website appear here." }}
          actions={(m) => (
            <Button variant="outline" size="sm" disabled={mark.isPending} onClick={() => mark.mutate({ id: m._id, isDone: !m.isDone })}>
              {m.isDone ? "Open again" : "Mark as answered"}
            </Button>
          )}
        />
      </Panel>
    </>
  );
}
