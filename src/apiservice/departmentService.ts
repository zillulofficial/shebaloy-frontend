import { get, patch, post } from "@/src/lib/api";
import type { Department } from "@/src/types/people.types";

export const departmentService = {
  list: () => get<Department[]>("/departments"),
  create: (input: object) => post<Department>("/departments", input),
  update: (id: string, input: object) => patch<Department>(`/departments/${id}`, input),
};
