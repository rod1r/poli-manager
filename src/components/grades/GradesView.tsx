import { GraduationCap } from "lucide-react";
import { useAcademicStore } from "../../store/useAcademicStore";
import type { AppView } from "../layout/nav";
import { GradeSimulator } from "./GradeSimulator";
import { SubjectGradeCard } from "./SubjectGradeCard";

export function GradesView({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  const enrolled = useAcademicStore((state) => state.enrolled);
  const calculatorGrades = useAcademicStore((state) => state.calculatorGrades);
  const updateCalculatorGrades = useAcademicStore((state) => state.updateCalculatorGrades);

  return (
    <section className="view">
      <header className="page-head">
        <div>
          <p className="eyebrow">Seguimiento académico</p>
          <h1 className="page-title">Notas y asistencia</h1>
          <p className="page-sub">
            Simulá tu PEP, revisá cuántas ausencias te quedan y consultá la habilitación de cada materia.
          </p>
        </div>
        <div className="page-actions">
          <span className="badge badge-neutral">
            {enrolled.length} {enrolled.length === 1 ? "materia" : "materias"}
          </span>
        </div>
      </header>

      <GradeSimulator grades={calculatorGrades} onChange={updateCalculatorGrades} />

      {enrolled.length ? (
        <section className="grade-list">
          <div className="section-head">
            <h2>Asistencia por materia</h2>
            <p>Umbrales del 70 % y 50 % según el reglamento de la facultad.</p>
          </div>
          {enrolled.map((item) => (
            <SubjectGradeCard key={item.subject.id} item={item} />
          ))}
        </section>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <GraduationCap size={24} />
          </div>
          <h2>Aún no agregaste materias</h2>
          <p>Explorá el catálogo y agregá tus secciones para consultar la asistencia por materia.</p>
          <div className="empty-actions">
            <button className="btn btn-primary" onClick={() => onNavigate("explore")}>
              Explorar materias
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
