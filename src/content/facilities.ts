import { Ambulance, BedDouble, FlaskConical, HeartPulse, Pill, ScanLine, Siren, type LucideIcon } from "lucide-react";
import type { Facility } from "@/src/types/setting.types";

/** Only the ones ticked in Settings are shown. */
export const FACILITY_DETAILS: Record<Facility, { icon: LucideIcon; text: string }> = {
  emergency: { icon: Siren, text: "For sudden illness and injuries. Come straight in, or call the emergency number on the way." },
  icu: { icon: HeartPulse, text: "Close watching and support for patients who are seriously ill." },
  laboratory: { icon: FlaskConical, text: "Blood, urine and other tests. Results your doctor asked for appear in your account when they are ready." },
  pharmacy: { icon: Pill, text: "Buy the medicines on your prescription before you go home." },
  imaging: { icon: ScanLine, text: "Pictures from inside the body, to help the doctor find the cause." },
  ambulance: { icon: Ambulance, text: "Call the hospital and tell us where the patient is." },
  rooms: { icon: BedDouble, text: "Shared wards and private cabins for patients who stay." },
};
