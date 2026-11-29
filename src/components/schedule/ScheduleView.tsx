import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Download, Trash2 } from "lucide-react";
import { hasScheduleConflict } from "../../domain/schedule";
import { useNow } from "../../hooks/useNow";
import { formatLongDate } from "../../lib/format";
import { subjectTone } from "../../lib/insights";
import { downloadSchedulePng } from "../../services/pngExporter";
import { useAcademicStore } from "../../store/useAcademicStore";
import type { AppView } from "../layout/nav";
import { DayAgenda } from "./DayAgenda";
import { ExamTimeline } from "./ExamTimeline";
import { TodayPanel } from "./TodayPanel";
import { WeeklyGrid } from "./WeeklyGrid";

export function ScheduleView({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  const { enrolled, exams, removeSubject } = useAcademicStore();
  const [tab, setTab] = useState<"week" | "exams">("week");
  const [shouldReveal, setShouldReveal] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const now = useNow();

  useEffect(() => {
    if (!shouldReveal) return;
    toolbarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setShouldReveal(false);
  }, [shouldReveal]);
  const subjects = enrolled.map(({ subject }) => subject);
  const conflictSubjects = subjects.filter((subject) =>
    hasScheduleConflict(subject, subjects.filter(({ id }) => id !== subject.id)),
  );
  const conflictIds = new Set(conflictSubjects.map(({ id }) => id));

  const exportImage = () => {
    try {
      downloadSchedulePng(subjects);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "No se pudo exportar la imagen.");
    }
  };

  return (
    <section className="view">
      <header className="page-head">
        <div>
          <p className="eyebrow">Semana en curso</p>
          <h1 className="page-title">Mi Horario</h1>
          <p className="page-sub">
            {formatLongDate(now)} · {subjects.length} {subjects.length === 1 ? "materia" : "materias"}
            {subjects.length > 0 && (conflictSubjects.length > 0 ? ` · ${conflictSubjects.length} con choque` : " · sin choques")}
          </p>
        </div>
        <div className="page-actions only-desktop-flex">
          <button className="btn btn-secondary" onClick={exportImage} disabled={!subjects.length}>
            <Download size={16} />
            Descargar PNG
          </button>
        </div>
      </header>

      <TodayPanel
        enrolled={enrolled}
        exams={exams}
        now={now}
        onOpenExams={() => {
          setTab("exams");
          setShouldReveal(true);
        }}
        onNavigate={onNavigate}
      />

      {enrolled.length > 0 && (
        <>
          {conflictSubjects.length > 0 && (
            <div className="notice is-warning">
              <AlertTriangle size={18} />
              <p>Revisá las materias marcadas: hay intervalos horarios superpuestos.</p>
            </div>
          )}

          <div className="schedule-toolbar" ref={toolbarRef}>
            <div className="segmented" role="tablist" aria-label="Vista del horario">
              <button
                role="tab"
                aria-selected={tab === "week"}
                className={tab === "week" ? "is-active" : ""}
                onClick={() => setTab("week")}
              >
                Semana
              </button>
              <button
                role="tab"
                aria-selected={tab === "exams"}
                className={tab === "exams" ? "is-active" : ""}
                onClick={() => setTab("exams")}
              >
                Exámenes
              </button>
            </div>
            <p className="schedule-hint">
              {subjects.length} {subjects.length === 1 ? "materia" : "materias"} en el horario
            </p>
          </div>

          {tab === "week" ? (
            <>
              <div className="only-mobile">
                <DayAgenda subjects={subjects} conflictIds={conflictIds} now={now} />
              </div>
              <div className="only-desktop">
                <div className="surface week-surface">
                  <WeeklyGrid subjects={subjects} conflictIds={conflictIds} now={now} />
                </div>
              </div>
            </>
          ) : (
            <ExamTimeline />
          )}

          <section className="surface enrolled-section" aria-label="Materias en tu horario">
            <div className="surface-head">
              <div>
                <h2>Materias en tu horario</h2>
                <p>
                  {enrolled.length} {enrolled.length === 1 ? "sección agregada" : "secciones agregadas"}
                </p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("explore")}>
                Agregar materias
              </button>
            </div>
            <ul className="enrolled-list">
              {enrolled.map(({ subject }) => (
                <li className={`enrolled-row tone-${subjectTone(subject.id)}`} key={subject.id}>
                  <span className="enrolled-dot" aria-hidden="true" />
                  <div className="enrolled-main">
                    <strong>{subject.name}</strong>
                    <small>
                      {subject.career} · {subject.shift}
                      {subject.section ? ` · Sección ${subject.section}` : ""}
                    </small>
                  </div>
                  <span className="enrolled-room">{subject.schedule[0]?.room ?? subject.campus}</span>
                  <button
                    className="icon-button is-danger"
                    aria-label={`Quitar ${subject.name} del horario`}
                    title={`Quitar ${subject.name}`}
                    onClick={() => removeSubject(subject.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </section>
  );
}
