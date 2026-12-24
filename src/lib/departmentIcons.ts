import { Baby, Bone, Brain, Eye, Flower, HeartPulse, Smile, Stethoscope, type LucideIcon } from "lucide-react";

export const DEPARTMENT_ICONS: Record<string, LucideIcon> = { stethoscope: Stethoscope, "heart-pulse": HeartPulse, baby: Baby, flower: Flower, bone: Bone, brain: Brain, eye: Eye, smile: Smile };
export const departmentIcon = (key?: string) => DEPARTMENT_ICONS[key ?? ""] ?? Stethoscope;

export type FieldColor = { field: string; text: string };
const FIELDS: Record<string, string> = { "heart-pulse": "#ffd3c2", baby: "#d3ece6", flower: "#fbdfe3", bone: "#f1ecdf", brain: "#e4e0f5", eye: "#dceaf8", smile: "#fcefc9" };
/** Every department has its own colour field. General care keeps the deep teal of the brand. */
export const departmentColor = (key?: string): FieldColor => (FIELDS[key ?? ""] ? { field: FIELDS[key!], text: "#062e35" } : { field: "#0b5560", text: "#ffffff" });
