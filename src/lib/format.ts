import { DAYS, type Day } from "../types/catalog";

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const WEEKDAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

export function capitalize(value: string): string {
  return value.charAt(0).toLocaleUpperCase("es") + value.slice(1);
}

export function formatLongDate(date: Date): string {
  return `${capitalize(WEEKDAYS[date.getDay()])} ${date.getDate()} de ${MONTHS[date.getMonth()]}`;
}

export function formatClock(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  if (safe < 60) return `${safe} min`;
  const hours = Math.floor(safe / 60);
  const rest = safe % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function todayDay(date: Date): Day | undefined {
  const index = date.getDay() - 1;
  return index >= 0 && index < DAYS.length ? DAYS[index] : undefined;
}

export function dayAbbreviation(day: Day): string {
  return day.slice(0, 3);
}

export function monthAbbreviation(date: Date): string {
  return MONTHS[date.getMonth()].slice(0, 3).toLocaleUpperCase("es");
}

export function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function weekDates(now: Date): Date[] {
  const monday = new Date(now);
  const offset = now.getDay() === 0 ? 1 : 1 - now.getDay();
  monday.setDate(now.getDate() + offset);
  monday.setHours(0, 0, 0, 0);
  return DAYS.map((_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
}
