import { normalizeExamText } from "../domain/exams";
import type { Exam, Subject } from "../types/catalog";
import { capitalize, monthAbbreviation, parseIsoDate } from "./format";

export function examDay(exam: Exam): Date {
  return parseIsoDate(exam.fecha);
}

export function examHasFinished(exam: Exam, now: Date): boolean {
  const day = examDay(exam);
  if (exam.horaFin) {
    const [hour, minute] = exam.horaFin.split(":").map(Number);
    day.setHours(hour, minute, 0, 0);
  } else {
    day.setHours(23, 59, 59, 999);
  }
  return day.getTime() < now.getTime();
}

export function remainingLabel(exam: Exam, now: Date): string {
  if (examHasFinished(exam, now)) return "Finalizado";
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = examDay(exam);
  const days = Math.round((day.getTime() - today.getTime()) / 86_400_000);
  if (days <= 0) return "Hoy";
  if (days === 1) return "Mañana";
  return `En ${days} días`;
}

export function formattedExamDate(value: string): string {
  const date = parseIsoDate(value);
  const weekday = capitalize(
    ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][date.getDay()].slice(0, 3),
  );
  const month = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][date.getMonth()];
  return `${weekday} ${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function examDateParts(value: string): { day: string; month: string; weekday: string } {
  const date = parseIsoDate(value);
  const weekday = capitalize(
    ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][date.getDay()].slice(0, 3),
  );
  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: monthAbbreviation(date),
    weekday,
  };
}

export function examBelongsToSubject(exam: Exam, subject: Subject): boolean {
  if (exam.subjectId) return exam.subjectId === subject.id;
  return (
    normalizeExamText(exam.materia) === normalizeExamText(subject.name) &&
    (!exam.seccion || normalizeExamText(exam.seccion) === normalizeExamText(subject.section ?? "")) &&
    (!exam.sede || normalizeExamText(exam.sede) === normalizeExamText(subject.campus)) &&
    (!exam.carrera || normalizeExamText(exam.carrera) === normalizeExamText(subject.career)) &&
    (!exam.turno || normalizeExamText(exam.turno) === normalizeExamText(subject.shift))
  );
}

export function examBadgeClass(type: string): "accent" | "violet" | "warning" | "neutral" {
  const normalized = normalizeExamText(type);
  if (normalized.includes("revision")) return "neutral";
  if (normalized.includes("final")) return "violet";
  if (normalized.includes("recuperatorio")) return "warning";
  if (normalized.includes("parcial")) return "accent";
  return "neutral";
}
