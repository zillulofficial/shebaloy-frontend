import { Baby, Bone, Brain, Eye, Flower, HeartPulse, Smile, Stethoscope, type LucideIcon } from "lucide-react";

export const DEPARTMENT_ICONS: Record<string, LucideIcon> = { stethoscope: Stethoscope, "heart-pulse": HeartPulse, baby: Baby, flower: Flower, bone: Bone, brain: Brain, eye: Eye, smile: Smile };
export const departmentIcon = (key?: string) => DEPARTMENT_ICONS[key ?? ""] ?? Stethoscope;
