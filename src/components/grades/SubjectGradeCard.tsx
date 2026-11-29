import { ChevronDown } from "lucide-react";
import { attendancePercentage, attendancePermission, estimateClassCount } from "../../domain/attendance";
import { useAcademicStore } from "../../store/useAcademicStore";
import type { EnrolledSubject } from "../../types/academic";
import { AttendancePanel } from "./AttendancePanel";

export function SubjectGradeCard({ item }: { item: EnrolledSubject }) {
  const updateAttendance = useAcademicStore((state) => state.updateAttendance);
  const daysPerWeek = new Set(item.subject.schedule.map(({ day }) => day)).size;
  const total = estimateClassCount(daysPerWeek, item.attendance.weeksSemester);
  const percentage =
    item.attendance.manualPercentage !== undefined
      ? item.attendance.manualPercentage
      : attendancePercentage(total, item.attendance.absences);
  const permission = attendancePermission(percentage);
  const hasData = total > 0 || item.attendance.manualPercentage !== undefined;
  const tone = !hasData ? "neutral" : permission === "none" ? "danger" : permission === "second-only" ? "warning" : "success";
  const statusLabel = !hasData
    ? "Sin datos"
    : permission === "none"
      ? "Sin derecho"
      : permission === "second-only"
        ? "Solo 2.º final"
        : "Habilitado";

  return (
    <details className="grade-card surface" open>
      <summary className="grade-summary">
        <div className="grade-summary-main">
          <strong>{item.subject.name}</strong>
          <small>
            {item.subject.career} · {item.subject.shift}
            {item.subject.section ? ` · Sección ${item.subject.section}` : ""}
          </small>
        </div>
        <div className="grade-summary-side">
          <span className={`badge badge-${tone}`}>{statusLabel}</span>
          <span className="grade-percent mono">{percentage}%</span>
          <ChevronDown className="grade-chevron" size={18} />
        </div>
      </summary>
      <div className="grade-card-content">
        {item.subject.onlyFinal && (
          <div className="notice">Solo derecho a examen final. Esta materia no genera bloques semanales.</div>
        )}
        {item.subject.hasLab && <div className="notice">Ver horario de prácticas de laboratorio.</div>}
        <AttendancePanel item={item} onChange={(patch) => updateAttendance(item.subject.id, patch)} />
      </div>
    </details>
  );
}
