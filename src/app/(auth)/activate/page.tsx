import type { Metadata } from "next";
import { CodeSteps } from "@/src/app/segments/AuthPageSegments/CodeSteps";

export const metadata: Metadata = { title: "Activate your account" };

export default function Page() {
  return <CodeSteps purpose="setup" />;
}
