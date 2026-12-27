import type { Metadata } from "next";
import { DepartmentList } from "@/src/app/segments/DepartmentPageSegments/DepartmentList";

export const metadata: Metadata = { title: "Departments" };

export default function Page() {
  return <DepartmentList />;
}
