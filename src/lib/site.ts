import { connection } from "next/server";
import { cache } from "react";
import type { Directory } from "@/src/types/people.types";
import type { Hospital } from "@/src/types/setting.types";
import type { PublicLabTest } from "@/src/types/site.types";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:5100";

/** For the public pages only. They are made on the server, so search engines can read them. A change by the staff shows within a minute. */
async function load<T>(path: string): Promise<T> {
  // Never at build time, when the backend may not be running
  await connection();
  const res = await fetch(`${BACKEND}/api/v1/public/${path}`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`The backend answered ${res.status} for ${path}`);
  return ((await res.json()) as { data: T }).data;
}

export const getHospital = cache(() => load<Hospital>("hospital"));
export const getDirectory = cache(() => load<Directory>("directory"));
export const getLabTests = cache(() => load<PublicLabTest[]>("lab-tests"));

/** One value of the address, like ?doctor= */
export const first = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");
/** Text written one item per line. */
export const lines = (text?: string) => (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
