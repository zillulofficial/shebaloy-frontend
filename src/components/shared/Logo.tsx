"use client";

import { cn } from "@/lib/utils";
import { useHospital } from "@/src/hooks/useHospital";

export const logoUrl = (version: number) => `/api/v1/public/hospital/logo?v=${version}`;

/** The hospital's own logo and name. Until it has a logo: a house with a medical cross for a door, because "Shebaloy" means house of care. */
export function Logo({ light = false, rail = false, className }: { light?: boolean; rail?: boolean; className?: string }) {
  const hospital = useHospital();
  const name = hospital?.name ?? "Shebaloy";
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      {hospital?.logoVersion ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl(hospital.logoVersion)} alt="" className={cn("h-9 w-auto max-w-24 shrink-0 max-lg:max-w-9 object-contain", light && "rounded-md bg-white p-0.5")} />
      ) : (
        <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden>
          <path d="M20 3 37 16.5V32a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V16.5L20 3Z" className={light ? "fill-white" : "fill-primary"} />
          <path d="M17.2 14.5h5.6v5.7h5.7v5.6h-5.7v5.7h-5.6v-5.7h-5.7v-5.6h5.7v-5.7Z" className={light ? "fill-deep" : "fill-white"} />
        </svg>
      )}
      <span className={cn("font-display leading-tight font-bold tracking-tight", name.length > 14 ? "text-base" : "text-xl", light ? "text-white" : "text-deep", rail && "max-lg:sr-only")}>{name}</span>
    </span>
  );
}
