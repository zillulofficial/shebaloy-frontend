"use client";

import { Search } from "lucide-react";
import { useDeferredValue, useState, ViewTransition } from "react";
import { cn } from "@/lib/utils";
import { Select } from "@/src/components/forms/Field";
import { EmptyState } from "@/src/components/shared/States";
import { departmentColor } from "@/src/lib/departmentIcons";
import { money } from "@/src/lib/format";
import { WEEK } from "@/src/lib/options";
import type { Directory } from "@/src/types/people.types";
import { DoctorCard } from "./DoctorCard";

const FEES = [50000, 80000, 100000, 150000];

export function DoctorSearch({ directory: { departments, doctors }, start }: { directory: Directory; start: { search: string; department: string } }) {
  const [filters, setFilters] = useState({ search: start.search, department: departments.find((d) => d.code.toLowerCase() === start.department.toLowerCase())?._id ?? "", day: "", fee: "" });
  const set = (change: Partial<typeof filters>) => setFilters((f) => ({ ...f, ...change }));
  // The list follows a moment later as a transition, which lets the cards slide to their new places
  const { search, department, day, fee } = useDeferredValue(filters);
  const departmentOf = (id: string) => departments.find((d) => d._id === id);
  const words = search.trim().toLowerCase();
  const shown = doctors.filter((d) => (!department || d.departmentId === department) && (!day || d.weeklySchedule.some((s) => s.day === day)) && (!fee || d.consultationFee <= Number(fee)) && `${d.name} ${d.specialization} ${departmentOf(d.departmentId)?.name ?? ""}`.toLowerCase().includes(words));
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="flex h-14 items-center gap-3 rounded-2xl bg-background px-5 focus-within:ring-3 focus-within:ring-ring/50">
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <span className="sr-only">Name or specialization</span>
          <input type="search" value={filters.search} onChange={(e) => set({ search: e.target.value })} placeholder="Name or specialization" className="min-w-0 flex-1 bg-transparent text-[1rem] outline-none" />
        </label>
        <Select aria-label="Day" value={filters.day} onChange={(e) => set({ day: e.target.value })} options={[{ value: "", label: "Any day" }, ...WEEK]} className="h-14 rounded-2xl px-4 sm:w-40" />
        <Select aria-label="Fee" value={filters.fee} onChange={(e) => set({ fee: e.target.value })} options={[{ value: "", label: "Any fee" }, ...FEES.map((f) => ({ value: String(f), label: `Up to ${money(f)}` }))]} className="h-14 rounded-2xl px-4 sm:w-40" />
      </div>
      <div role="group" aria-label="Department" className="mt-4 flex flex-wrap gap-2">
        {[{ _id: "", name: "All departments" }, ...departments].map((d) => (
          <button key={d._id} type="button" aria-pressed={filters.department === d._id} onClick={() => set({ department: d._id })} className={cn("h-11 rounded-full px-5 font-medium transition-colors duration-quick", filters.department === d._id ? "bg-ink text-white" : "bg-secondary text-secondary-foreground hover:bg-mint/40")}>
            {d.name}
          </button>
        ))}
      </div>
      <h2 className="sr-only">Doctors</h2>
      <p role="status" className="mt-8 mb-5 text-muted-foreground">
        {shown.length} {shown.length === 1 ? "doctor" : "doctors"}
      </p>
      {shown.length ? (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((d) => {
            const its = departmentOf(d.departmentId);
            return (
              <ViewTransition key={d._id} default="none" enter="appear" exit="appear" update="slide">
                <li>
                  <DoctorCard doctor={d} department={its?.name} tint={departmentColor(its?.icon)} />
                </li>
              </ViewTransition>
            );
          })}
        </ul>
      ) : (
        <EmptyState title="No doctor fits this search" text="Try another day, fee or department." />
      )}
    </>
  );
}
