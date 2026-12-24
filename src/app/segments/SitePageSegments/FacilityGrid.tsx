import Link from "next/link";
import { FACILITY_DETAILS } from "@/src/content/facilities";
import { FACILITIES } from "@/src/lib/options";
import type { Facility } from "@/src/types/setting.types";

export function FacilityGrid({ facilities }: { facilities: Facility[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {FACILITIES.filter((f) => facilities.includes(f.value)).map(({ value, label }) => {
        const { icon: Icon, text } = FACILITY_DETAILS[value];
        return (
          <li key={value} className="flex gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-white">
              <Icon className="size-6" aria-hidden />
            </span>
            <div>
              <h3 className="text-lg font-semibold">{label}</h3>
              <p className="text-muted-foreground">{text}</p>
              {value === "laboratory" && <Link href="/lab-tests" className="font-semibold text-primary hover:underline">See the prices</Link>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
