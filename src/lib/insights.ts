import type { AttendancePermission, EnrolledSubject } from "../types/academic";
import type { ClassBlock, Day, Exam, Subject } from "../types/catalog";
import { absencesRemaining, attendancePercentage, attendancePermission, estimateClassCount } from "../domain/attendance";
import { getExamTimestamp } from "../domain/exams";
import { parseTimeRange, type TimeInterval } from "../domain/schedule";
import { DAYS } from "../types/catalog";
import { examBelongsToSubject, examHasFinished } from "./exams";
import { formatClock, formatDuration, todayDay } from "./format";

export interface ClassEntry {
  subject: Subject;
  block: ClassBlock;
  day: Day;
  start: number;
  end: number;
}

export interface NextClass extends ClassEntry {
  status: "current" | "next" | "later";
  daysAhead: number;
  label: string;
  detail: string;
}

function classEntries(enrolled: EnrolledSubject[]): ClassEntry[] {
  const entries: ClassEntry[] = [];
  for (const { subject } of enrolled) {
    if (subject.onlyFinal) continue;
    for (const block of subject.schedule) {
      const interval = parseTimeRange(block.time);
      if (!interval) continue;
      entries.push({ subject, block, day: block.day, start: interval.start, end: interval.end });
    }
  }
  return entries;
}

export function getNextClass(enrolled: EnrolledSubject[], now: Date): NextClass | undefined {
  const entries = classEntries(enrolled);
  if (!entries.length) return undefined;

  const today = todayDay(now);
  const minutes = now.getHours() * 60 + now.getMinutes();

  if (today) {
    const todays = entries.filter((entry) => entry.day === today).sort((a, b) => a.start - b.start);
    const current = todays.find((entry) => entry.start <= minutes && minutes < entry.end);
    if (current) {
      return {
        ...current,
        status: "current",
        daysAhead: 0,
        label: "En curso",
        detail: `Quedan ${formatDuration(current.end - minutes)}`,
      };
    }
    const next = todays.find((entry) => entry.start > minutes);
    if (next) {
      return {
        ...next,
        status: "next",
        daysAhead: 0,
        label: `En ${formatDuration(next.start - minutes)}`,
        detail: `${formatClock(next.start)}–${formatClock(next.end)}`,
      };
    }
  }

  const todayIndex = today ? DAYS.indexOf(today) : -1;
  const later = entries
    .map((entry) => {
      const index = DAYS.indexOf(entry.day);
      let daysAhead = todayIndex >= 0 ? (index - todayIndex + 7) % 7 : index + 1;
      if (daysAhead === 0) daysAhead = 7;
      return { ...entry, daysAhead };
    })
    .sort((a, b) => a.daysAhead - b.daysAhead || a.start - b.start);

  const next = later[0];
  if (!next) return undefined;
  return {
    ...next,
    status: "later",
    label: next.daysAhead === 1 ? "Mañana" : `El ${next.day.toLocaleLowerCase("es")}`,
    detail: `${formatClock(next.start)}–${formatClock(next.end)}`,
  };
}

export function getUpcomingExam(exams: Exam[], enrolled: EnrolledSubject[], now: Date): Exam | undefined {
  return exams
    .filter((exam) => !examHasFinished(exam, now) && enrolled.some(({ subject }) => examBelongsToSubject(exam, subject)))
    .sort((a, b) => getExamTimestamp(a) - getExamTimestamp(b))[0];
}

export interface AttendanceRisk {
  item: EnrolledSubject;
  total: number;
  percentage: number;
  permission: AttendancePermission;
  remaining50: number;
  remaining70: number;
  daysPerWeek: number;
}

export function getAttendanceRisk(enrolled: EnrolledSubject[]): AttendanceRisk | undefined {
  let best: AttendanceRisk | undefined;
  for (const item of enrolled) {
    const daysPerWeek = new Set(item.subject.schedule.map(({ day }) => day)).size;
    const total = estimateClassCount(daysPerWeek, item.attendance.weeksSemester);
    const manual = item.attendance.manualPercentage;
    if (total <= 0 && manual === undefined) continue;
    const percentage = manual !== undefined ? manual : attendancePercentage(total, item.attendance.absences);
    const candidate: AttendanceRisk = {
      item,
      total,
      percentage,
      permission: attendancePermission(percentage),
      remaining50: absencesRemaining(total, item.attendance.absences, 50),
      remaining70: absencesRemaining(total, item.attendance.absences, 70),
      daysPerWeek,
    };
    if (!best || candidate.percentage < best.percentage) best = candidate;
  }
  return best;
}

export interface WeekBounds {
  start: number;
  end: number;
  hours: number[];
}

export function getWeekBounds(subjects: Subject[]): WeekBounds {
  const intervals = subjects
    .filter(({ onlyFinal }) => !onlyFinal)
    .flatMap((subject) => subject.schedule.map(({ time }) => parseTimeRange(time)))
    .filter((interval): interval is TimeInterval => interval !== undefined);

  if (!intervals.length) {
    const start = 7 * 60;
    const end = 22 * 60;
    return { start, end, hours: hourMarks(start, end) };
  }

  const earliest = Math.min(...intervals.map(({ start }) => start));
  const latest = Math.max(...intervals.map(({ end }) => end));
  const start = Math.max(0, Math.floor(earliest / 60) * 60 - 60);
  let end = Math.min(24 * 60, Math.ceil(latest / 60) * 60 + 60);
  if (end - start < 6 * 60) end = Math.min(24 * 60, start + 6 * 60);
  return { start, end, hours: hourMarks(start, end) };
}

function hourMarks(start: number, end: number): number[] {
  const marks: number[] = [];
  for (let minute = start; minute <= end; minute += 60) marks.push(minute);
  return marks;
}

export function subjectTone(id: string): number {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }
  return hash % 6;
}
