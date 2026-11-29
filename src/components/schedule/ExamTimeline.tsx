import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarClock, CalendarPlus, Pencil, Trash2, X } from "lucide-react";
import { createExamId, getExamTimestamp, normalizeExamText } from "../../domain/exams";
import {
  examBadgeClass,
  examBelongsToSubject,
  examDateParts,
  examHasFinished,
  formattedExamDate,
  remainingLabel,
} from "../../lib/exams";
import { useAcademicStore } from "../../store/useAcademicStore";
import type { Exam } from "../../types/catalog";

type ExamForm = Pick<
  Exam,
  "materia" | "seccion" | "tipo" | "fecha" | "horaInicio" | "horaFin" | "aula" | "observaciones"
>;

function emptyForm(): ExamForm {
  return {
    materia: "",
    seccion: "",
    tipo: "1er Parcial",
    fecha: localDateInputValue(new Date()),
    horaInicio: "",
    horaFin: "",
    aula: "",
    observaciones: "",
  };
}

function localDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function ExamEditor({
  initial,
  materiaOptions,
  onClose,
  onSave,
}: {
  initial: ExamForm;
  materiaOptions: string[];
  onClose: () => void;
  onSave: (form: ExamForm) => void;
}) {
  const [form, setForm] = useState(initial);
  const update = (patch: Partial<ExamForm>) => setForm((current) => ({ ...current, ...patch }));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("is-locked");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("is-locked");
    };
  }, [onClose]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave({
      ...form,
      materia: form.materia.trim(),
      seccion: form.seccion.trim(),
      observaciones: form.observaciones.trim(),
    });
  };

  return (
    <div
      className="sheet-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className="sheet" role="dialog" aria-modal="true" aria-labelledby="exam-editor-title" onSubmit={submit}>
        <div className="sheet-head">
          <div>
            <p className="eyebrow">Agenda de evaluaciones</p>
            <h2 id="exam-editor-title" className="sheet-title">
              {initial.materia ? "Editar examen" : "Agregar examen"}
            </h2>
            <p className="sheet-desc">Completá los datos de la evaluación. Solo aparece para las materias de tu horario.</p>
          </div>
          <button type="button" className="icon-button" aria-label="Cerrar formulario" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body">
          <div className="form-grid">
            <label className="field field-full">
              <span className="field-label">Materia</span>
              <input
                className="input"
                required
                list="exam-materia-options"
                value={form.materia}
                onChange={(event) => update({ materia: event.target.value })}
                placeholder="Nombre de la materia"
              />
            </label>
            <label className="field">
              <span className="field-label">Sección</span>
              <input className="input" value={form.seccion} onChange={(event) => update({ seccion: event.target.value })} />
            </label>
            <label className="field">
              <span className="field-label">Tipo</span>
              <input
                className="input"
                required
                list="exam-type-options"
                value={form.tipo}
                onChange={(event) => update({ tipo: event.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Fecha</span>
              <input
                className="input"
                required
                type="date"
                value={form.fecha}
                onChange={(event) => update({ fecha: event.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Hora de inicio</span>
              <input
                className="input"
                type="time"
                value={form.horaInicio}
                onChange={(event) => update({ horaInicio: event.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Hora de fin</span>
              <input
                className="input"
                type="time"
                value={form.horaFin}
                onChange={(event) => update({ horaFin: event.target.value })}
              />
            </label>
            <label className="field">
              <span className="field-label">Aula</span>
              <input className="input" value={form.aula} onChange={(event) => update({ aula: event.target.value })} />
            </label>
            <label className="field field-full">
              <span className="field-label">Observaciones</span>
              <textarea
                className="textarea"
                rows={3}
                value={form.observaciones}
                onChange={(event) => update({ observaciones: event.target.value })}
              />
            </label>
          </div>

          <datalist id="exam-materia-options">
            {materiaOptions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <datalist id="exam-type-options">
            {["1er Parcial", "2do Parcial", "1er Final", "2do Final", "Final", "Recuperatorio", "Revisión"].map((type) => (
              <option key={type} value={type} />
            ))}
          </datalist>
        </div>

        <div className="sheet-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary">
            Guardar examen
          </button>
        </div>
      </form>
    </div>
  );
}

export function ExamTimeline() {
  const { exams, enrolled, addExam, updateExam, deleteExam } = useAcademicStore();
  const [subjectFilter, setSubjectFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [editing, setEditing] = useState<Exam>();
  const [adding, setAdding] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [upcomingLimit, setUpcomingLimit] = useState(40);
  const [pastLimit, setPastLimit] = useState(40);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const enrolledExams = useMemo(
    () => exams.filter((exam) => enrolled.some(({ subject }) => examBelongsToSubject(exam, subject))),
    [exams, enrolled],
  );
  const subjectOptions = useMemo(
    () => [...new Set(enrolled.map(({ subject }) => subject.name))].filter(Boolean).sort(),
    [enrolled],
  );
  const typeOptions = useMemo(() => [...new Set(enrolledExams.map(({ tipo }) => tipo))].sort(), [enrolledExams]);
  const visible = useMemo(
    () =>
      enrolledExams
        .filter(
          (exam) =>
            (!subjectFilter || normalizeExamText(exam.materia) === normalizeExamText(subjectFilter)) &&
            (!typeFilter || exam.tipo === typeFilter),
        )
        .sort((a, b) => getExamTimestamp(a) - getExamTimestamp(b)),
    [enrolledExams, subjectFilter, typeFilter],
  );
  const upcoming = visible.filter((exam) => !examHasFinished(exam, now));
  const past = visible.filter((exam) => examHasFinished(exam, now)).sort((a, b) => getExamTimestamp(b) - getExamTimestamp(a));
  const editForm: ExamForm | undefined = editing
    ? {
        materia: editing.materia,
        seccion: editing.seccion,
        tipo: editing.tipo,
        fecha: editing.fecha,
        horaInicio: editing.horaInicio,
        horaFin: editing.horaFin,
        aula: editing.aula,
        observaciones: editing.observaciones,
      }
    : undefined;

  const saveNewExam = (form: ExamForm) => {
    const exam: Exam = { ...form, id: "", origen: "manual" };
    exam.id = `${createExamId(exam)}-manual-${Date.now()}`;
    addExam(exam);
    setAdding(false);
  };
  const saveEditedExam = (form: ExamForm) => {
    if (!editing) return;
    updateExam(editing.id, form);
    setEditing(undefined);
  };

  const renderExam = (exam: Exam) => {
    const finished = examHasFinished(exam, now);
    const parts = examDateParts(exam.fecha);
    return (
      <article className={`exam-row ${finished ? "is-finished" : ""}`} key={exam.id}>
        <div className="exam-date" aria-hidden="true">
          <span className="exam-date-weekday">{parts.weekday}</span>
          <strong className="exam-date-day mono">{parts.day}</strong>
          <span className="exam-date-month">{parts.month}</span>
        </div>
        <div className="exam-main">
          <div className="exam-title-row">
            <h3>{exam.materia}</h3>
            <span className={`badge badge-${examBadgeClass(exam.tipo)}`}>{exam.tipo}</span>
          </div>
          <div className="exam-meta">
            <span>{formattedExamDate(exam.fecha)}</span>
            {(exam.horaInicio || exam.horaFin) && (
              <span className="mono">
                {exam.horaInicio || "—"}
                {exam.horaFin ? `–${exam.horaFin}` : ""}
              </span>
            )}
            {exam.aula && <span>{exam.aula}</span>}
            {exam.seccion && <span>Sección {exam.seccion}</span>}
          </div>
          {exam.observaciones && <p className="exam-observations">{exam.observaciones}</p>}
        </div>
        <div className="exam-side">
          <span className={`exam-countdown ${finished ? "is-finished" : ""}`}>{remainingLabel(exam, now)}</span>
          <div className="exam-actions">
            <button
              className="icon-button"
              title="Editar examen"
              aria-label={`Editar ${exam.tipo}: ${exam.materia}`}
              onClick={() => setEditing(exam)}
            >
              <Pencil size={16} />
            </button>
            <button
              className="icon-button is-danger"
              title="Eliminar examen"
              aria-label={`Eliminar ${exam.tipo}: ${exam.materia}`}
              onClick={() => deleteExam(exam.id)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </article>
    );
  };

  const emptyTitle = !enrolled.length
    ? "Agregá materias para ver exámenes"
    : enrolledExams.length
      ? "Sin resultados para estos filtros"
      : "Sin fechas de examen cargadas";
  const emptyCopy = !enrolled.length
    ? "Los exámenes se asocian a las materias de tu horario. Agregá una sección desde Explorar."
    : enrolledExams.length
      ? "Probá con otra materia u otro tipo de evaluación."
      : "Importá una planilla con fechas o agregá una evaluación manualmente.";

  return (
    <section className="exam-view">
      <div className="exam-toolbar">
        <div>
          <h2>Fechas de exámenes</h2>
          <p>
            {visible.length} {visible.length === 1 ? "evaluación" : "evaluaciones"} · Solo materias de tu horario.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setAdding(true)}>
          <CalendarPlus size={16} />
          Agregar examen
        </button>
      </div>

      <div className="exam-filters surface">
        <label className="field">
          <span className="field-label">Materia</span>
          <select
            className="select"
            value={subjectFilter}
            onChange={(event) => {
              setSubjectFilter(event.target.value);
              setUpcomingLimit(40);
              setPastLimit(40);
            }}
          >
            <option value="">Todas las materias</option>
            {subjectOptions.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Tipo de examen</span>
          <select
            className="select"
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value);
              setUpcomingLimit(40);
              setPastLimit(40);
            }}
          >
            <option value="">Todos los tipos</option>
            {typeOptions.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
      </div>

      {upcoming.length > 0 && (
        <section className="exam-group">
          <div className="exam-group-head">
            <h3>Próximos</h3>
            <span className="count-badge">{upcoming.length}</span>
          </div>
          <div className="exam-list">{upcoming.slice(0, upcomingLimit).map(renderExam)}</div>
          {upcoming.length > upcomingLimit && (
            <button className="btn btn-secondary exam-load-more" onClick={() => setUpcomingLimit((limit) => limit + 40)}>
              Mostrar más próximos
            </button>
          )}
        </section>
      )}

      {past.length > 0 && (
        <section className="exam-group exam-group-past">
          <div className="exam-group-head">
            <h3>Finalizados</h3>
            <span className="count-badge">{past.length}</span>
          </div>
          <div className="exam-list">{past.slice(0, pastLimit).map(renderExam)}</div>
          {past.length > pastLimit && (
            <button className="btn btn-secondary exam-load-more" onClick={() => setPastLimit((limit) => limit + 40)}>
              Mostrar más finalizados
            </button>
          )}
        </section>
      )}

      {!visible.length && (
        <div className="empty-state">
          <div className="empty-icon">
            <CalendarClock size={24} />
          </div>
          <h2>{emptyTitle}</h2>
          <p>{emptyCopy}</p>
        </div>
      )}

      {adding && <ExamEditor initial={emptyForm()} materiaOptions={subjectOptions} onClose={() => setAdding(false)} onSave={saveNewExam} />}
      {editing && editForm && (
        <ExamEditor initial={editForm} materiaOptions={subjectOptions} onClose={() => setEditing(undefined)} onSave={saveEditedExam} />
      )}
    </section>
  );
}
