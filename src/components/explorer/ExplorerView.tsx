import { useMemo, useState } from "react";
import { Info, Search, SlidersHorizontal, X } from "lucide-react";
import { hasScheduleConflict } from "../../domain/schedule";
import { useAcademicStore } from "../../store/useAcademicStore";
import type { Subject } from "../../types/catalog";
import { CourseCard } from "./CourseCard";
import { SemesterGroup } from "./SemesterGroup";

export function ExplorerView() {
  const { catalog, enrolled, addSubject } = useAcademicStore();
  const [search, setSearch] = useState("");
  const [campus, setCampus] = useState("Todas las sedes");
  const [career, setCareer] = useState("Todas las carreras");
  const [emphasis, setEmphasis] = useState("Todos los énfasis");
  const [shift, setShift] = useState("Todos los turnos");
  const [onlyFinal, setOnlyFinal] = useState(false);

  const careers = useMemo(() => [...new Set(catalog.map(({ career }) => career).filter(Boolean))].sort(), [catalog]);
  const emphases = useMemo(
    () => [...new Set(catalog.map(({ emphasis }) => emphasis).filter((value): value is string => Boolean(value)))].sort(),
    [catalog],
  );
  const subjects = useMemo(
    () =>
      catalog.filter((subject) => {
        const text = `${subject.name} ${subject.teacher ?? ""} ${subject.career}`.toLocaleLowerCase("es");
        return (
          (campus === "Todas las sedes" || subject.campus === campus) &&
          (career === "Todas las carreras" || subject.career === career) &&
          (emphasis === "Todos los énfasis" || subject.emphasis === emphasis) &&
          (shift === "Todos los turnos" || subject.shift === shift) &&
          (!onlyFinal || subject.onlyFinal) &&
          text.includes(search.toLocaleLowerCase("es"))
        );
      }),
    [catalog, campus, career, emphasis, shift, onlyFinal, search],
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
    emphasis !== "Todos los énfasis" ||
    shift !== "Todos los turnos" ||
    onlyFinal;

  const resetFilters = () => {
    setSearch("");
    setCampus("Todas las sedes");
    setCareer("Todas las carreras");
    setEmphasis("Todos los énfasis");
    setShift("Todos los turnos");
    setOnlyFinal(false);
  };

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
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar asignatura o docente"
            aria-label="Buscar asignatura o docente"
          />
          {search && (
            <button className="search-clear" aria-label="Borrar búsqueda" onClick={() => setSearch("")}>
              <X size={16} />
            </button>
          )}
        </label>

        <div className="filter-grid">
          <label className="field">
            <span className="field-label">Sede</span>
            <select className="select" value={campus} onChange={(event) => setCampus(event.target.value)}>
              <option value="Todas las sedes">Todas</option>
              {[...new Set(catalog.map(({ campus: value }) => value))].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Carrera</span>
            <select className="select" value={career} onChange={(event) => setCareer(event.target.value)}>
              <option value="Todas las carreras">Todas</option>
              {careers.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Énfasis</span>
            <select className="select" value={emphasis} onChange={(event) => setEmphasis(event.target.value)}>
              <option value="Todos los énfasis">Todos</option>
              {emphases.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Turno</span>
            <select className="select" value={shift} onChange={(event) => setShift(event.target.value)}>
              <option value="Todos los turnos">Todos</option>
              {[...new Set(catalog.map(({ shift: value }) => value).filter(Boolean))].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="filter-foot">
          <label className="checkbox">
            <input type="checkbox" checked={onlyFinal} onChange={(event) => setOnlyFinal(event.target.checked)} />
            <span>Mostrar solo materias con derecho a examen final</span>
          </label>
          {hasFilters && (
            <button className="btn btn-ghost btn-sm" onClick={resetFilters}>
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
              <button className="btn btn-secondary" onClick={resetFilters}>
                Limpiar filtros
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
