import type { Metadata } from "next";
import { NewPassword } from "@/src/app/segments/AuthPageSegments/NewPassword";

export const metadata: Metadata = { title: "Choose a password" };

export default function Page() {
  return <NewPassword />;
}
