import { BookOpen, CalendarDays, GraduationCap, type LucideIcon } from "lucide-react";

export type AppView = "explore" | "schedule" | "grades";

export interface NavOption {
  id: AppView;
  label: string;
  shortLabel: string;
  Icon: LucideIcon;
}

export const navigation: NavOption[] = [
  { id: "explore", label: "Explorar", shortLabel: "Explorar", Icon: BookOpen },
  { id: "schedule", label: "Mi Horario", shortLabel: "Horario", Icon: CalendarDays },
  { id: "grades", label: "Notas y asistencia", shortLabel: "Notas", Icon: GraduationCap },
];
