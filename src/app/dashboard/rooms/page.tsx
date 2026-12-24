import type { Metadata } from "next";
import { RoomBoard } from "@/src/app/segments/RoomPageSegments/RoomBoard";

export const metadata: Metadata = { title: "Rooms and beds" };

export default function Page() {
  return <RoomBoard />;
}
