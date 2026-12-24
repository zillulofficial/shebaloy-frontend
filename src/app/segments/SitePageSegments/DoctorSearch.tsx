"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/src/components/forms/Field";
import { EmptyState } from "@/src/components/shared/States";
import { money } from "@/src/lib/format";
import { WEEK } from "@/src/lib/options";
import type { Directory } from "@/src/types/people.types";
import { DoctorCard } from "./DoctorCard";

const FEES = [50000, 80000, 100000, 150000];
const label = "grid gap-1.5 text-sm font-medium";

export function DoctorSearch({ directory: { departments, doctors }, start }: { directory: Directory; start: { search: string; department: string } }) {
  const [search, setSearch] = useState(start.search);
  const [department, setDepartment] = useState(departments.find((d) => d.code.toLowerCase() === start.department.toLowerCase())?._id ?? "");
  const [day, setDay] = useState("");
  const [fee, setFee] = useState("");
  const nameOf = (id: string) => departments.find((d) => d._id === id)?.name;
  const words = search.trim().toLowerCase();
  const shown = doctors.filter((d) => (!department || d.departmentId === department) && (!day || d.weeklySchedule.some((s) => s.day === day)) && (!fee || d.consultationFee <= Number(fee)) && `${d.name} ${d.specialization} ${nameOf(d.departmentId) ?? ""}`.toLowerCase().includes(words));
  return (
    <>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className={label}>
          Name or specialization
          <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className={label}>
          Department
          <Select value={department} onChange={(e) => setDepartment(e.target.value)} options={[{ value: "", label: "All departments" }, ...departments.map((d) => ({ value: d._id, label: d.name }))]} />
        </label>
        <label className={label}>
          Day
          <Select value={day} onChange={(e) => setDay(e.target.value)} options={[{ value: "", label: "Any day" }, ...WEEK]} />
        </label>
        <label className={label}>
          Fee
          <Select value={fee} onChange={(e) => setFee(e.target.value)} options={[{ value: "", label: "Any fee" }, ...FEES.map((f) => ({ value: String(f), label: `Up to ${money(f)}` }))]} />
        </label>
      </div>
      <p role="status" className="mb-4 text-muted-foreground">
        {shown.length} {shown.length === 1 ? "doctor" : "doctors"}
      </p>
      {shown.length ? (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((d) => (
            <li key={d._id}>
              <DoctorCard doctor={d} department={nameOf(d.departmentId)} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No doctor fits this search" text="Try another day, fee or department." />
      )}
    </>
  );
}
