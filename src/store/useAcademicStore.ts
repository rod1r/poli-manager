import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AttendanceInputs, EnrolledSubject, GradeInputs } from "../types/academic";
import { createExamId, legacyExamToExam } from "../domain/exams";
import type { Exam, Subject } from "../types/catalog";
import { sampleCatalog, sampleExams } from "../data/sampleCatalog";

export interface ExplorerFilters {
  search: string;
  campus: string;
  career: string;
  shift: string;
  onlyFinal: boolean;
}

export const DEFAULT_EXPLORER_FILTERS: ExplorerFilters = {
  search: "",
  campus: "Todas las sedes",
  career: "Todas las carreras",
  shift: "Todos los turnos",
  onlyFinal: false,
};

interface AcademicState {
  catalog: Subject[];
  enrolled: EnrolledSubject[];
  exams: Exam[];
  calculatorGrades: GradeInputs;
  explorerFilters: ExplorerFilters;
  setCatalog: (subjects: Subject[]) => void;
  importPlan: (subjects: Subject[], exams: Exam[]) => void;
  updateExplorerFilters: (patch: Partial<ExplorerFilters>) => void;
  resetExplorerFilters: () => void;
  addSubject: (subject: Subject) => void;
  removeSubject: (id: string) => void;
  updateGrades: (id: string, patch: Partial<GradeInputs>) => void;
  updateCalculatorGrades: (patch: Partial<GradeInputs>) => void;
  updateAttendance: (id: string, patch: Partial<AttendanceInputs>) => void;
  addExam: (exam: Exam) => void;
  updateExam: (id: string, patch: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  replaceState: (catalog: Subject[], enrolled: EnrolledSubject[], exams?: Exam[], calculatorGrades?: GradeInputs) => void;
}

function initialGrades(): GradeInputs {
  return {
    tps: [undefined, undefined, undefined, undefined],
    weightParciales: 50,
    weightTPs: 50,
    recoveryEnabled: false,
    recoveryTarget: "lowest",
  };
}

function validScore(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100 ? value : undefined;
}

function validWeight(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100 ? value : undefined;
}

function normalizeCalculatorGrades(value: unknown): GradeInputs {
  const data = typeof value === "object" && value !== null ? value as Partial<GradeInputs> : {};
  const weightParciales = validWeight(data.weightParciales) ?? 50;
  const weightTPs = validWeight(data.weightTPs) ?? 100 - weightParciales;
  const recoveryTarget = data.recoveryTarget === "p1" || data.recoveryTarget === "p2" || data.recoveryTarget === "lowest"
    ? data.recoveryTarget
    : "lowest";
  return {
    p1: validScore(data.p1),
    p2: validScore(data.p2),
    tps: Array.from({ length: 4 }, (_, index) => validScore(Array.isArray(data.tps) ? data.tps[index] : undefined)),
    weightParciales,
    weightTPs,
    recoveryEnabled: data.recoveryEnabled === true,
    recoveryScore: validScore(data.recoveryScore),
    recoveryTarget,
    finalExam: validScore(data.finalExam),
  };
}

function uniqueExams(exams: Exam[]): Exam[] {
  const byId = new Map<string, Exam>();
  for (const exam of exams) {
    const id = exam.id || createExamId(exam);
    byId.set(id, { ...exam, id });
  }
  return [...byId.values()];
}

function normalizeExplorerFilters(value: unknown): ExplorerFilters {
  const data = typeof value === "object" && value !== null ? value as Partial<ExplorerFilters> : {};
  return {
    search: typeof data.search === "string" ? data.search : DEFAULT_EXPLORER_FILTERS.search,
    campus: typeof data.campus === "string" ? data.campus : DEFAULT_EXPLORER_FILTERS.campus,
    career: typeof data.career === "string" ? data.career : DEFAULT_EXPLORER_FILTERS.career,
    shift: typeof data.shift === "string" ? data.shift : DEFAULT_EXPLORER_FILTERS.shift,
    onlyFinal: data.onlyFinal === true,
  };
}

function validateExplorerFilters(filters: ExplorerFilters, catalog: Subject[]): ExplorerFilters {
  const availableCampuses = new Set<string>(catalog.map(({ campus }) => campus));
  const availableCareers = new Set(catalog.map(({ career }) => career).filter(Boolean));
  const availableShifts = new Set(catalog.map(({ shift }) => shift).filter(Boolean));
  return {
    ...filters,
    campus: filters.campus === DEFAULT_EXPLORER_FILTERS.campus || availableCampuses.has(filters.campus)
      ? filters.campus
      : DEFAULT_EXPLORER_FILTERS.campus,
    career: filters.career === DEFAULT_EXPLORER_FILTERS.career || availableCareers.has(filters.career)
      ? filters.career
      : DEFAULT_EXPLORER_FILTERS.career,
    shift: filters.shift === DEFAULT_EXPLORER_FILTERS.shift || availableShifts.has(filters.shift)
      ? filters.shift
      : DEFAULT_EXPLORER_FILTERS.shift,
  };
}

function migratePersistedState(persisted: unknown): Pick<AcademicState, "catalog" | "enrolled" | "exams" | "calculatorGrades" | "explorerFilters"> {
  const data = (typeof persisted === "object" && persisted !== null ? persisted : {}) as {
    catalog?: Subject[];
    enrolled?: EnrolledSubject[];
    exams?: Exam[];
    calculatorGrades?: GradeInputs;
    explorerFilters?: unknown;
  };
  const catalog = Array.isArray(data.catalog) ? data.catalog : sampleCatalog;
  const enrolled = Array.isArray(data.enrolled) ? data.enrolled : [];
  const legacySubjects = Array.isArray(data.exams) ? [] : [...catalog, ...enrolled.map(({ subject }) => subject)];
  const legacyExams = legacySubjects.flatMap((subject) => Array.isArray(subject.exams)
    ? subject.exams.flatMap((exam, index) => {
        const migrated = legacyExamToExam(subject, exam, index);
        return migrated ? [migrated] : [];
      })
    : []);
  return {
    catalog,
    enrolled,
    exams: uniqueExams([...legacyExams, ...(Array.isArray(data.exams) ? data.exams : [])]),
    calculatorGrades: normalizeCalculatorGrades(data.calculatorGrades),
    explorerFilters: validateExplorerFilters(normalizeExplorerFilters(data.explorerFilters), catalog),
  };
}

export const useAcademicStore = create<AcademicState>()(
  persist(
    (set, get) => ({
      catalog: sampleCatalog,
      enrolled: [],
      exams: sampleExams,
      calculatorGrades: initialGrades(),
      explorerFilters: DEFAULT_EXPLORER_FILTERS,
      setCatalog: (catalog) =>
        set((state) => ({ catalog, explorerFilters: validateExplorerFilters(state.explorerFilters, catalog) })),
      importPlan: (catalog, importedExams) =>
        set((state) => {
          const nextCatalog = catalog.length ? catalog : state.catalog;
          return {
            catalog: nextCatalog,
            exams: uniqueExams([...state.exams.filter(({ origen }) => origen !== "excel"), ...importedExams]),
            explorerFilters: validateExplorerFilters(state.explorerFilters, nextCatalog),
          };
        }),
      updateExplorerFilters: (patch) =>
        set((state) => ({ explorerFilters: { ...state.explorerFilters, ...patch } })),
      resetExplorerFilters: () => set({ explorerFilters: DEFAULT_EXPLORER_FILTERS }),
      addSubject: (subject) =>
        set((state) => {
          if (state.enrolled.some(({ subject: current }) => current.id === subject.id)) return state;
          return {
            enrolled: [
              ...state.enrolled,
              {
                subject,
                grades: initialGrades(),
                attendance: { absences: 0, weeksSemester: 16 },
              },
            ],
          };
        }),
      removeSubject: (id) => set((state) => ({ enrolled: state.enrolled.filter(({ subject }) => subject.id !== id) })),
      updateGrades: (id, patch) =>
        set((state) => ({
          enrolled: state.enrolled.map((item) =>
            item.subject.id === id ? { ...item, grades: { ...item.grades, ...patch } } : item,
          ),
        })),
      updateCalculatorGrades: (patch) =>
        set((state) => ({ calculatorGrades: { ...state.calculatorGrades, ...patch } })),
      updateAttendance: (id, patch) =>
        set((state) => ({
          enrolled: state.enrolled.map((item) =>
            item.subject.id === id ? { ...item, attendance: { ...item.attendance, ...patch } } : item,
          ),
        })),
      addExam: (exam) => set((state) => ({ exams: uniqueExams([...state.exams, { ...exam, origen: exam.origen ?? "manual" }]) })),
      updateExam: (id, patch) =>
        set((state) => ({
          exams: state.exams.map((exam) => exam.id === id ? { ...exam, ...patch, id } : exam),
        })),
      deleteExam: (id) => set((state) => ({ exams: state.exams.filter((exam) => exam.id !== id) })),
      replaceState: (catalog, enrolled, exams, calculatorGrades) => {
        const migrated = migratePersistedState({ catalog, enrolled, exams, calculatorGrades: calculatorGrades ?? get().calculatorGrades });
        set(migrated);
      },
    }),
    {
      name: "fpuna-manager-state",
      version: 5,
      migrate: (persisted) => migratePersistedState(persisted),
    },
  ),
);
