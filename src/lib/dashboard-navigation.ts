import { Activity, BedDouble, Building2, CalendarClock, CalendarDays, FlaskConical, KeyRound, LayoutDashboard, Mail, ReceiptText, ScrollText, Settings, ShieldCheck, Stethoscope, TestTubes, UserRound, UserRoundPlus, Users, type LucideIcon } from "lucide-react";
import type { Permission } from "@/src/types/auth.types";

export type NavItem = { href: string; label: string; icon: LucideIcon; needs?: Permission[] };

/** The staff sidebar. The same list decides who may open a page (see DashboardAccessGuard). */
export const DASHBOARD_NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "Today",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/appointments", label: "Appointments", icon: CalendarDays, needs: ["appointment.view"] },
      { href: "/dashboard/patients", label: "Patients", icon: Users, needs: ["patient.view"] },
      { href: "/dashboard/lab", label: "Laboratory", icon: FlaskConical, needs: ["lab.order", "lab.process"] },
      { href: "/dashboard/rooms", label: "Rooms and beds", icon: BedDouble, needs: ["room.view"] },
      { href: "/dashboard/billing", label: "Billing", icon: ReceiptText, needs: ["billing.view"] },
      { href: "/dashboard/registrations", label: "Account requests", icon: UserRoundPlus, needs: ["account.approve"] },
      { href: "/dashboard/messages", label: "Website messages", icon: Mail, needs: ["message.manage"] },
    ],
  },
  {
    title: "Hospital",
    items: [
      { href: "/dashboard/doctors", label: "Doctors", icon: Stethoscope, needs: ["doctor.manage"] },
      { href: "/dashboard/schedules", label: "Doctor schedules", icon: CalendarClock, needs: ["schedule.manage"] },
      { href: "/dashboard/staff", label: "Staff", icon: UserRound, needs: ["staff.manage"] },
      { href: "/dashboard/accounts", label: "Accounts", icon: KeyRound, needs: ["account.manage"] },
      { href: "/dashboard/departments", label: "Departments", icon: Building2, needs: ["department.manage"] },
      { href: "/dashboard/lab-tests", label: "Lab test prices", icon: TestTubes, needs: ["lab.catalog"] },
    ],
  },
  {
    title: "Oversight",
    items: [
      { href: "/dashboard/reports", label: "Reports", icon: Activity, needs: ["report.view"] },
      { href: "/dashboard/audit-log", label: "Audit log", icon: ScrollText, needs: ["audit.view"] },
      { href: "/dashboard/roles", label: "Roles and access", icon: ShieldCheck, needs: ["role.manage"] },
      { href: "/dashboard/settings", label: "Settings", icon: Settings, needs: ["settings.manage"] },
    ],
  },
];

/** Pages that are not in the sidebar themselves. */
const EXTRA_RULES: NavItem[] = [
  { href: "/dashboard/consultations", label: "Consultation", icon: Stethoscope, needs: ["record.view"] },
  { href: "/dashboard/prescriptions", label: "Prescription", icon: ScrollText, needs: ["record.view"] },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

const inside = (path: string, href: string) => path === href || (href !== "/dashboard" && path.startsWith(`${href}/`));
export const activeItem = (path: string) => [...DASHBOARD_NAV.flatMap((g) => g.items), ...EXTRA_RULES].find((item) => inside(path, item.href));
