import { get } from "@/src/lib/api";
import type { Report } from "@/src/types/office.types";

export const reportService = {
  range: (from: string, to: string) => get<Report>("/reports", { from, to }),
  /** The home page of the signed-in role. Each panel knows its own shape. */
  dashboard: <T>() => get<T>("/dashboard"),
};
