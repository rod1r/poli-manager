import { AlertTriangle, BookPlus, Check, FlaskConical } from "lucide-react";
import { parseTimeRange } from "../../domain/schedule";
import { dayAbbreviation, formatClock } from "../../lib/format";
import type { Subject } from "../../types/catalog";

export function CourseCard({
  subject,
  conflict,
  enrolled,
  onAdd,
}: {
  subject: Subject;
  conflict: boolean;
  enrolled: boolean;
  onAdd: () => void;
}) {
  return (
    <article className={`course-card ${conflict ? "is-conflict" : ""}`}>
      <div className="course-topline">
        <div className="course-heading">
          <p className="course-meta">
            {subject.career} · {subject.shift}
            {subject.section ? ` · Sección ${subject.section}` : ""}
          </p>
          <h3>{subject.name}</h3>
        </div>
        <button
          className={`btn btn-sm course-add ${enrolled ? "is-added" : "btn-secondary"}`}
          onClick={onAdd}
          disabled={enrolled}
          aria-label={enrolled ? `${subject.name} ya está en tu horario` : `Agregar ${subject.name} a tu horario`}
        >
          {enrolled ? <Check size={16} /> : <BookPlus size={16} />}
          <span>{enrolled ? "Agregada" : "Agregar"}</span>
        </button>
      </div>

      {subject.teacher && <p className="course-teacher">{subject.teacher}</p>}

      {subject.schedule.length > 0 && (
        <ul className="course-schedule" aria-label={`Horario de ${subject.name}`}>
          {subject.schedule.slice(0, 3).map((block, index) => {
            const interval = parseTimeRange(block.time);
            const time = interval ? `${formatClock(interval.start)}–${formatClock(interval.end)}` : block.time;
            return (
              <li key={`${block.day}-${index}`} className="course-schedule-row">
                <span className="course-day">{dayAbbreviation(block.day)}</span>
                <span className="course-time mono">{time}</span>
                {block.room && <span className="course-room">{block.room}</span>}
              </li>
            );
          })}
          {subject.schedule.length > 3 && (
            <li className="course-schedule-more">+{subject.schedule.length - 3} bloques más</li>
          )}
        </ul>
      )}

      {subject.schedule.length === 0 && (
        <p className="course-no-schedule">Sin bloques semanales: se cursa solo con derecho a examen final.</p>
      )}

      <div className="course-foot">
        <div className="badges">
          {subject.onlyFinal && <span className="badge badge-violet">Solo examen final</span>}
          {subject.hasLab && (
            <span className="badge badge-neutral">
              <FlaskConical size={13} /> Laboratorio
            </span>
          )}
          {conflict && (
            <span className="badge badge-danger">
              <AlertTriangle size={13} /> Choque con tu horario
            </span>
          )}
        </div>
        {subject.semester > 0 && <span className="course-semester">{subject.semester}° sem.</span>}
      </div>
    </article>
  );
}
