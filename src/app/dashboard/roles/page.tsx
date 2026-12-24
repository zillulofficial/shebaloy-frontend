import type { Metadata } from "next";
import { RoleEditor } from "@/src/app/segments/RolePageSegments/RoleEditor";

export const metadata: Metadata = { title: "Roles and access" };

export default function Page() {
  return <RoleEditor />;
}
