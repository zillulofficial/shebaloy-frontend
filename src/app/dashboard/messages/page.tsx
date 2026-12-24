import type { Metadata } from "next";
import { MessageList } from "@/src/app/segments/MessagePageSegments/MessageList";

export const metadata: Metadata = { title: "Website messages" };

export default function Page() {
  return <MessageList />;
}
