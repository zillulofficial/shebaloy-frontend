import type { Metadata } from "next";
import { RegistrationList } from "@/src/app/segments/RegistrationPageSegments/RegistrationList";

export const metadata: Metadata = { title: "Account requests" };

export default function Page() {
  return <RegistrationList />;
}
