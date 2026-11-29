import { useMemo } from "react";
import { Info, Search, SlidersHorizontal, X } from "lucide-react";
import { hasScheduleConflict } from "../../domain/schedule";
import { useAcademicStore } from "../../store/useAcademicStore";
import type { Subject } from "../../types/catalog";
import { CourseCard } from "./CourseCard";
import { SemesterGroup } from "./SemesterGroup";

export function ExplorerView() {
  const { catalog, enrolled, addSubject, explorerFilters, updateExplorerFilters, resetExplorerFilters } = useAcademicStore();
  const { search, campus, career, shift, onlyFinal } = explorerFilters;

  const careers = useMemo(() => [...new Set(catalog.map(({ career }) => career).filter(Boolean))].sort(), [catalog]);
  const subjects = useMemo(
    () =>
      catalog.filter((subject) => {
        const text = `${subject.name} ${subject.teacher ?? ""} ${subject.career}`.toLocaleLowerCase("es");
        return (
          (campus === "Todas las sedes" || subject.campus === campus) &&
          (career === "Todas las carreras" || subject.career === career) &&
          (shift === "Todos los turnos" || subject.shift === shift) &&
          (!onlyFinal || subject.onlyFinal) &&
          text.includes(search.toLocaleLowerCase("es"))
        );
      }),
    [catalog, campus, career, shift, onlyFinal, search],
  );
  const groups = useMemo(() => {
    const map = new Map<number, Subject[]>();
    subjects.forEach((subject) => map.set(subject.semester, [...(map.get(subject.semester) ?? []), subject]));
    return [...map.entries()].sort(([a], [b]) => a - b);
  }, [subjects]);
  const enrolledSubjects = enrolled.map(({ subject }) => subject);
  const isDemo = catalog.some(({ id }) => id.startsWith("sample-"));
  const hasFilters =
    Boolean(search) ||
    campus !== "Todas las sedes" ||
    career !== "Todas las carreras" ||
    shift !== "Todos los turnos" ||
    onlyFinal;

  return (
    <section className="view">
      <header className="page-head">
        <div>
          <p className="eyebrow">Catálogo académico</p>
          <h1 className="page-title">Explorar materias</h1>
          <p className="page-sub">
            {subjects.length} de {catalog.length} secciones
            {hasFilters ? " con los filtros aplicados" : " disponibles"}.
          </p>
        </div>
        <div className="page-actions">
          {isDemo && <span className="badge badge-neutral">Catálogo de demostración</span>}
        </div>
      </header>

      {isDemo && (
        <div className="notice is-info">
          <Info size={18} />
          <p>Estas secciones son datos de ejemplo. Importá la planilla oficial para reemplazarlas por tu oferta real.</p>
        </div>
      )}

      <section className="filter-panel surface" aria-label="Filtros del catálogo">
        <label className="search">
          <Search size={18} />
          <input
            className="input"
            value={search}
            onChange={(event) => updateExplorerFilters({ search: event.target.value })}
            placeholder="Buscar asignatura o docente"
            aria-label="Buscar asignatura o docente"
          />
          {search && (
            <button className="search-clear" aria-label="Borrar búsqueda" onClick={() => updateExplorerFilters({ search: "" })}>
              <X size={16} />
            </button>
          )}
        </label>

        <div className="filter-grid">
          <label className="field">
            <span className="field-label">Sede</span>
            <select className="select" value={campus} onChange={(event) => updateExplorerFilters({ campus: event.target.value })}>
              <option value="Todas las sedes">Todas</option>
              {[...new Set(catalog.map(({ campus: value }) => value))].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Carrera</span>
            <select className="select" value={career} onChange={(event) => updateExplorerFilters({ career: event.target.value })}>
              <option value="Todas las carreras">Todas</option>
              {careers.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Turno</span>
            <select className="select" value={shift} onChange={(event) => updateExplorerFilters({ shift: event.target.value })}>
              <option value="Todos los turnos">Todos</option>
              {[...new Set(catalog.map(({ shift: value }) => value).filter(Boolean))].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="filter-foot">
          <label className="checkbox">
            <input type="checkbox" checked={onlyFinal} onChange={(event) => updateExplorerFilters({ onlyFinal: event.target.checked })} />
            <span>Mostrar solo materias con derecho a examen final</span>
          </label>
          {hasFilters && (
            <button className="btn btn-ghost btn-sm" onClick={resetExplorerFilters}>
              Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {groups.length ? (
        <div className="semester-list">
          {groups.map(([semester, entries], index) => (
            <SemesterGroup key={semester} semester={semester} count={entries.length} defaultOpen={index === 0}>
              {entries.map((subject) => {
                const conflict = hasScheduleConflict(subject, enrolledSubjects.filter(({ id }) => id !== subject.id));
                return (
                  <CourseCard
                    key={subject.id}
                    subject={subject}
                    conflict={conflict}
                    enrolled={enrolledSubjects.some(({ id }) => id === subject.id)}
                    onAdd={() => addSubject(subject)}
                  />
                );
              })}
            </SemesterGroup>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <SlidersHorizontal size={24} />
          </div>
          <h2>No hay materias para mostrar</h2>
          <p>Cambiá los filtros aplicados o importá la planilla oficial de la facultad.</p>
          {hasFilters && (
            <div className="empty-actions">
              <button className="btn btn-secondary" onClick={resetExplorerFilters}>
                Limpiar filtros
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
