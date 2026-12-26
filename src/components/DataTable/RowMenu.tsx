"use client";

import { MoreHorizontal, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export type RowAction = { label: string; icon: LucideIcon; onSelect: () => void; destructive?: boolean };

export function RowMenu({ label, actions }: { label: string; actions: (RowAction | false | undefined)[] }) {
  const shown = actions.filter((a): a is RowAction => Boolean(a));
  if (!shown.length) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={label} data-row-menu />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {shown.map(({ label: text, icon: Icon, onSelect, destructive }) => (
          <DropdownMenuItem key={text} variant={destructive ? "destructive" : "default"} onClick={onSelect}>
            <Icon /> {text}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
