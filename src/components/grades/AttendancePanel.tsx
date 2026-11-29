import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Minus, Plus, XCircle } from "lucide-react";
import { absencesRemaining, attendancePercentage, attendancePermission, estimateClassCount } from "../../domain/attendance";
import type { EnrolledSubject } from "../../types/academic";

export function AttendancePanel({
  item,
  onChange,
}: {
  item: EnrolledSubject;
  onChange: (patch: Partial<EnrolledSubject["attendance"]>) => void;
}) {
  const [mode, setMode] = useState<"counter" | "manual">(
    item.attendance.manualPercentage === undefined ? "counter" : "manual",
  );
  const daysPerWeek = new Set(item.subject.schedule.map(({ day }) => day)).size;
  const total = estimateClassCount(daysPerWeek, item.attendance.weeksSemester);
  const percentage =
    mode === "manual" && item.attendance.manualPercentage !== undefined
      ? item.attendance.manualPercentage
      : attendancePercentage(total, item.attendance.absences);
  const permission = attendancePermission(percentage);
  const maximumFor = (threshold: number) => absencesRemaining(total, item.attendance.absences, threshold);
  const hasData = total > 0 || item.attendance.manualPercentage !== undefined;
  const tone = !hasData ? "neutral" : permission === "none" ? "danger" : permission === "second-only" ? "warning" : "good";
  const meterTone = tone === "good" ? "is-success" : tone === "warning" ? "is-warning" : tone === "danger" ? "is-danger" : "";
  const status = !hasData
    ? "No hay días de clase para estimar la asistencia"
    : permission === "first-and-second"
      ? "Habilitado para 1er Final y 2do Final"
      : permission === "second-only"
        ? "Habilitado únicamente para 2do Final"
        : "Sin derecho a examen final";
  const shortStatus = !hasData
    ? "Sin datos"
    : permission === "first-and-second"
      ? "Habilitado"
      : permission === "second-only"
        ? "Solo 2.º final"
        : "Sin derecho";

  const estimatedAbsences = useMemo(() => {
    if (total <= 0) return 0;
    let best = 0;
    let distance = Number.POSITIVE_INFINITY;
    for (let absences = 0; absences <= total; absences += 1) {
      const current = Math.abs(attendancePercentage(total, absences) - percentage);
      if (current < distance) {
        distance = current;
        best = absences;
      }
    }
    return best;
  }, [total, percentage]);

  const changeMode = (next: "counter" | "manual") => {
    setMode(next);
    if (next === "counter") {
      onChange({ absences: estimatedAbsences, manualPercentage: undefined });
    } else {
      onChange({ manualPercentage: attendancePercentage(total, item.attendance.absences) });
    }
  };

  const setManualPercentage = (value: number) => {
    const bounded = Math.max(0, Math.min(100, value));
    let best = 0;
    let distance = Number.POSITIVE_INFINITY;
    for (let absences = 0; absences <= total; absences += 1) {
      const current = Math.abs(attendancePercentage(total, absences) - bounded);
      if (current < distance) {
        best = absences;
        distance = current;
      }
    }
    onChange({ manualPercentage: bounded, absences: best });
  };

  const marginText = (value: number) =>
    value === 0 ? "Sin margen" : `${value} ${value === 1 ? "ausencia más" : "ausencias más"}`;

  return (
    <section className="attendance">
      <div className="attendance-head">
        <div>
          <h3>Asistencia</h3>
          <p>
            {total} clases estimadas · {daysPerWeek} {daysPerWeek === 1 ? "día" : "días"} por semana
          </p>
        </div>
        <div className="attendance-value">
          <strong className="mono">{percentage}%</strong>
          <span
            className={`status-pill ${
              tone === "good" ? "is-success" : tone === "warning" ? "is-warning" : tone === "danger" ? "is-danger" : ""
            }`}
          >
            {shortStatus}
          </span>
        </div>
      </div>

      <div className="meter" role="img" aria-label={`Asistencia ${percentage}%`}>
        <div className="meter-track">
          <div className={`meter-fill ${meterTone}`} style={{ width: `${percentage}%` }} />
          <span className="meter-tick" style={{ left: "50%" }} />
          <span className="meter-tick" style={{ left: "70%" }} />
        </div>
        <div className="meter-labels" aria-hidden="true">
          <span style={{ left: "0%" }}>0</span>
          <span style={{ left: "50%" }}>50 %</span>
          <span style={{ left: "70%" }}>70 %</span>
          <span style={{ left: "100%" }}>100</span>
        </div>
      </div>

      <div className="attendance-controls">
        <label className="field attendance-weeks">
          <span className="field-label">Semanas del semestre</span>
          <input
            className="input"
            type="number"
            min="1"
            max="30"
            value={item.attendance.weeksSemester}
            onChange={(event) => onChange({ weeksSemester: Math.max(1, Number(event.target.value) || 1) })}
          />
        </label>
        <div className="segmented" role="group" aria-label="Método para calcular la asistencia">
          <button className={mode === "counter" ? "is-active" : ""} onClick={() => changeMode("counter")}>
            Contar ausencias
          </button>
          <button className={mode === "manual" ? "is-active" : ""} onClick={() => changeMode("manual")}>
            Porcentaje oficial
          </button>
        </div>
      </div>

      {mode === "counter" ? (
        <div className="absence-counter">
          <button
            className="absence-step"
            aria-label="Restar una ausencia"
            onClick={() => onChange({ absences: Math.max(0, item.attendance.absences - 1), manualPercentage: undefined })}
          >
            <Minus size={18} />
          </button>
          <div className="absence-value">
            <strong className="mono">{item.attendance.absences}</strong>
            <span>{item.attendance.absences === 1 ? "ausencia" : "ausencias"}</span>
          </div>
          <button
            className="absence-step"
            aria-label="Sumar una ausencia"
            onClick={() =>
              onChange({ absences: Math.min(total, item.attendance.absences + 1), manualPercentage: undefined })
            }
          >
            <Plus size={18} />
          </button>
        </div>
      ) : (
        <label className="field attendance-manual">
          <span className="field-label">Porcentaje consultado en el sistema oficial</span>
          <input
            className="input"
            type="number"
            min="0"
            max="100"
            value={item.attendance.manualPercentage ?? percentage}
            onChange={(event) => setManualPercentage(Number(event.target.value) || 0)}
          />
        </label>
      )}

      <div className={`attendance-status status-${tone}`}>
        {tone === "good" ? (
          <CheckCircle2 size={16} />
        ) : tone === "warning" ? (
          <AlertTriangle size={16} />
        ) : tone === "danger" ? (
          <XCircle size={16} />
        ) : (
          <Info size={16} />
        )}
        <span>{status}</span>
      </div>

      {total > 0 && (
        <div className="absence-thresholds">
          <div>
            <span>Antes de bajar del 70 %</span>
            <strong>{marginText(maximumFor(70))}</strong>
          </div>
          <div>
            <span>Antes de bajar del 50 %</span>
            <strong>{marginText(maximumFor(50))}</strong>
          </div>
        </div>
      )}
    </section>
  );
}
