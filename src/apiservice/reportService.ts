import { get } from "@/src/lib/api";
import type { Dashboard, Report } from "@/src/types/office.types";

export const reportService = {
  range: (from: string, to: string) => get<Report>("/reports", { from, to }),
  dashboard: () => get<Dashboard>("/dashboard"),
};
