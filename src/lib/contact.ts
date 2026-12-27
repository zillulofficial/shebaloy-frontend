import type { Hospital } from "@/src/types/setting.types";
import { WEEK } from "./options";
import { shiftText } from "./schedule";

export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const mapLink = (address: string) => `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: address })}`;
/** Every day with its hours. Empty until the hospital fills them in. */
export const openingHours = ({ workingHours }: Hospital): [string, string][] =>
  workingHours.length ? WEEK.map(({ value, label }) => [label, workingHours.filter((h) => h.day === value).map(shiftText).join(", ") || "Closed"]) : [];
