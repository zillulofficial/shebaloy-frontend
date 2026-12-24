import { CalendarDays, FileHeart, FlaskConical, Home, Pill, ReceiptText, Stethoscope } from "lucide-react";
import type { NavItem } from "./dashboard-navigation";

export const PORTAL_NAV: NavItem[] = [
  { href: "/patient-portal", label: "Home", icon: Home },
  { href: "/patient-portal/doctors", label: "Doctors", icon: Stethoscope },
  { href: "/patient-portal/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/patient-portal/prescriptions", label: "Prescriptions", icon: Pill },
  { href: "/patient-portal/lab-reports", label: "Lab reports", icon: FlaskConical },
  { href: "/patient-portal/history", label: "Medical history", icon: FileHeart },
  { href: "/patient-portal/billing", label: "Bills", icon: ReceiptText },
];
