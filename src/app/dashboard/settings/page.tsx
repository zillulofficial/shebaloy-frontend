import type { Metadata } from "next";
import { SettingsPage } from "@/src/app/segments/SettingPageSegments/SettingsPage";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <SettingsPage />;
}
