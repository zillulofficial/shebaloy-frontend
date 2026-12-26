"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search, Stethoscope, UserRound, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { doctorService } from "@/src/apiservice/doctorService";
import { patientService } from "@/src/apiservice/patientService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { useDebounce } from "@/src/hooks/useDebounce";
import type { NavItem } from "@/src/lib/dashboard-navigation";

type Result = { key: string; group: string; title: string; detail?: string; icon: LucideIcon; href: string };

function CommandSearch({ pages, recent, onOpen }: { pages: NavItem[]; recent: Result[]; onOpen: (result: Result) => void }) {
  const { can } = useAuth();
  const router = useRouter();
  const listId = useId();
  const list = useRef<HTMLUListElement>(null);
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const search = useDebounce(text.trim(), 200);
  const ready = search.length > 1;
  // Whoever can edit doctors goes to the doctor list, the front desk goes to the schedule
  const doctorPage = can("doctor.manage") ? "/dashboard/doctors" : can("schedule.manage") ? "/dashboard/schedules" : null;
  const patients = useQuery({ queryKey: ["patients", "command", search], queryFn: () => patientService.list({ search, limit: 6 }), enabled: ready && can("patient.view"), placeholderData: keepPreviousData });
  const doctors = useQuery({ queryKey: ["doctors", "command", search], queryFn: () => doctorService.list({ search, limit: 5, active: "true" }), enabled: ready && Boolean(doctorPage) && can("doctor.view"), placeholderData: keepPreviousData });

  const words = text.trim().toLowerCase();
  const results: Result[] = [
    ...(words ? [] : recent.map((r) => ({ ...r, key: `recent-${r.key}`, group: "Recent" }))),
    ...((ready && patients.data?.items) || []).map((p) => ({ key: p._id, group: "Patients", title: p.name, detail: `${p.patientNo}, ${p.phone}`, icon: UserRound, href: `/dashboard/patients/${p._id}` })),
    ...((ready && doctors.data?.items) || []).map((d) => ({ key: d._id, group: "Doctors", title: d.name, detail: d.specialization, icon: Stethoscope, href: `${doctorPage}?${new URLSearchParams({ doctor: d._id, search: d.name })}` })),
    ...pages.filter((p) => p.label.toLowerCase().includes(words)).map((p) => ({ key: p.href, group: "Pages", title: p.label, icon: p.icon, href: p.href })),
  ];
  const current = Math.min(active, results.length - 1);
  const waiting = text.trim().length > 1 && (search !== text.trim() || patients.isFetching || doctors.isFetching);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [current]);
  const open = (result?: Result) => {
    if (!result) return;
    onOpen(result);
    router.push(result.href);
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b px-4">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          autoFocus
          role="combobox"
          aria-label="Search patients, doctors and pages"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={results[current] ? `${listId}-${current}` : undefined}
          autoComplete="off"
          placeholder={can("patient.view") ? "Name, mobile, patient number or page" : "Go to a page"}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (step && results.length) {
              e.preventDefault();
              setActive((current + step + results.length) % results.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              // Results of an older search must not open the wrong patient
              if (!waiting) open(results[current]);
            }
          }}
          className="h-14 min-w-0 flex-1 bg-transparent text-[1rem] outline-none"
        />
      </div>
      <ul ref={list} id={listId} role="listbox" aria-label="Results" className="max-h-96 overflow-y-auto p-2">
        {results.map((r, i) => (
          <li key={r.key} role="presentation">
            {results[i - 1]?.group !== r.group && <p className="px-3 pt-3 pb-1 text-sm font-medium text-muted-foreground">{r.group}</p>}
            <div id={`${listId}-${i}`} role="option" aria-selected={i === current} onMouseMove={() => setActive(i)} onClick={() => open(r)} className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5", i === current && "bg-primary/10")}>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"><r.icon className="size-5 fill-current/15" aria-hidden /></span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{r.title}</span>
                {r.detail && <span className="block truncate text-sm text-muted-foreground">{r.detail}</span>}
              </span>
            </div>
          </li>
        ))}
        {!results.length && <li className="px-3 py-8 text-center text-muted-foreground">{waiting ? "Searching…" : "Nothing found. Try a mobile number."}</li>}
      </ul>
    </>
  );
}

/** Ctrl+K from anywhere in the dashboard. */
export function CommandBar({ pages }: { pages: NavItem[] }) {
  const [open, setOpen] = useState(false);
  // Kept in memory only: these computers are shared, so no patient name stays behind after signing out
  const [recent, setRecent] = useState<Result[]>([]);
  const remember = (result: Result) => {
    const item = { ...result, key: result.key.replace(/^recent-/, "") };
    setRecent((list) => [item, ...list.filter((r) => r.key !== item.key)].slice(0, 5));
    setOpen(false);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      setOpen((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <button type="button" aria-label="Search" onClick={() => setOpen(true)} className="flex h-10 items-center gap-2.5 rounded-full bg-card px-4 text-muted-foreground shadow-card transition-shadow duration-quick hover:shadow-raised sm:w-72">
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="hidden sm:block">Search</span>
        <kbd className="ml-auto hidden rounded border bg-muted px-1.5 font-sans text-xs sm:block">Ctrl K</kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="top-[12dvh] translate-y-0 gap-0 overflow-hidden rounded-3xl bg-popover/90 p-0 backdrop-blur-xl duration-160 sm:max-w-xl">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <CommandSearch pages={pages} recent={recent} onOpen={remember} />
        </DialogContent>
      </Dialog>
    </>
  );
}
