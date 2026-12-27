import type { Metadata } from "next";
import { AccountList } from "@/src/app/segments/AccountPageSegments/AccountList";

export const metadata: Metadata = { title: "Accounts" };

export default function Page() {
  return <AccountList />;
}
