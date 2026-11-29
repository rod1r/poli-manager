import { ArrowRight, CalendarDays, GraduationCap } from "lucide-react";
import type { EnrolledSubject } from "../../types/academic";
import type { Exam } from "../../types/catalog";
import { examDateParts, remainingLabel } from "../../lib/exams";
import { formatClock } from "../../lib/format";
import { getAttendanceRisk, getNextClass, getUpcomingExam } from "../../lib/insights";
import type { AppView } from "../layout/nav";

function marginLabel(remaining: number): string {
  if (remaining === 0) return "Sin margen antes del 50 %";
  return `${remaining} ${remaining === 1 ? "ausencia" : "ausencias"} antes del 50 %`;
}

function FirstRun({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  return (
    <section className="first-run" aria-label="Primer paso">
      <div className="first-run-copy">
        <p className="eyebrow">Primer paso</p>
        <h2>Tu horario, en orden.</h2>
        <p>
          Agregá tus secciones desde el catálogo o importá la planilla oficial. Todo se guarda en tu dispositivo y
          funciona sin conexión.
        </p>
        <div className="first-run-actions">
          <button className="btn btn-primary" onClick={() => onNavigate("explore")}>
            Explorar materias
            <ArrowRight size={16} />
          </button>
          <span className="first-run-hint">También podés importar la planilla oficial desde las acciones de datos.</span>
        </div>
      </div>
      <ol className="first-run-steps">
        <li>
          <b>01</b>
          <span>Elegí sede, carrera y turno.</span>
        </li>
        <li>
          <b>02</b>
          <span>Agregá tus secciones al horario.</span>
        </li>
        <li>
          <b>03</b>
          <span>Consultá exámenes, notas y asistencia.</span>
        </li>
      </ol>
    </section>
  );
}

export function TodayPanel({
  enrolled,
  exams,
  now,
  onOpenExams,
  onNavigate,
}: {
  enrolled: EnrolledSubject[];
  exams: Exam[];
  now: Date;
  onOpenExams: () => void;
  onNavigate: (view: AppView) => void;
}) {
  if (!enrolled.length) return <FirstRun onNavigate={onNavigate} />;

  const nextClass = getNextClass(enrolled, now);
  const nextExam = getUpcomingExam(exams, enrolled, now);
  const risk = getAttendanceRisk(enrolled);
  const examParts = nextExam ? examDateParts(nextExam.fecha) : undefined;

  return (
    <section className="today-panel" aria-label="Resumen de hoy">
      <div className="today-cell">
        <p className="today-label">
          <span className={`today-dot ${nextClass?.status === "current" ? "is-live" : ""}`} />
          {nextClass?.status === "current" ? "Ahora" : "Próxima clase"}
        </p>
        {nextClass ? (
          <>
            <p className="today-value mono">
              {formatClock(nextClass.start)}–{formatClock(nextClass.end)}
            </p>
            <h2>{nextClass.subject.name}</h2>
            <p className="today-meta">
              {[
                nextClass.block.room,
                nextClass.subject.section ? `Sección ${nextClass.subject.section}` : nextClass.subject.career,
                nextClass.status === "later" ? nextClass.day : "Hoy",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div className="today-badge-row">
              <span className={`badge ${nextClass.status === "current" ? "badge-success" : "badge-accent"}`}>
                {nextClass.label}
              </span>
              <span className="today-detail">{nextClass.detail}</span>
            </div>
          </>
        ) : (
          <p className="today-empty">Las materias agregadas no tienen bloques semanales registrados.</p>
        )}
      </div>

      <div className="today-cell">
        <p className="today-label">
          <CalendarDays size={13} />
          Próximo examen
        </p>
        {nextExam && examParts ? (
          <>
            <p className="today-value mono">
              {examParts.day} <span className="today-value-unit">{examParts.month}</span>
            </p>
            <h2>{nextExam.materia}</h2>
            <p className="today-meta">
              {[nextExam.tipo, nextExam.horaInicio && `${nextExam.horaInicio}${nextExam.horaFin ? `–${nextExam.horaFin}` : ""}`, nextExam.aula]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div className="today-badge-row">
              <span className="badge badge-danger">{remainingLabel(nextExam, now)}</span>
              <button className="today-link" onClick={onOpenExams}>
                Ver agenda <ArrowRight size={13} />
              </button>
            </div>
          </>
        ) : (
          <div className="today-empty-block">
            <p className="today-empty">Sin exámenes próximos para las materias de tu horario.</p>
            <button className="today-link" onClick={onOpenExams}>
              Abrir agenda <ArrowRight size={13} />
            </button>
          </div>
        )}
      </div>

      <div className="today-cell">
        <p className="today-label">
          <GraduationCap size={13} />
          Asistencia más ajustada
        </p>
        {risk ? (
          <>
            <p
              className={`today-value mono ${
                risk.permission === "none" ? "is-danger" : risk.permission === "second-only" ? "is-warning" : ""
              }`}
            >
              {risk.percentage}%
            </p>
            <h2>{risk.item.subject.name}</h2>
            <p className="today-meta">
              {marginLabel(risk.remaining50)} · {risk.remaining70} antes del 70 %
            </p>
            <div className="today-badge-row">
              <span
                className={`status-pill ${
                  risk.permission === "none" ? "is-danger" : risk.permission === "second-only" ? "is-warning" : "is-success"
                }`}
              >
                {risk.permission === "none"
                  ? "Sin derecho a final"
                  : risk.permission === "second-only"
                    ? "Solo 2.º final"
                    : "Habilitado"}
              </span>
              <button className="today-link" onClick={() => onNavigate("grades")}>
                Ver asistencia <ArrowRight size={13} />
              </button>
            </div>
          </>
        ) : (
          <div className="today-empty-block">
            <p className="today-empty">Todavía no hay asistencia para calcular.</p>
            <button className="today-link" onClick={() => onNavigate("grades")}>
              Abrir notas <ArrowRight size={13} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
