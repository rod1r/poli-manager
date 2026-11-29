import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Image as ImageIcon,
  MoreHorizontal,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import type { ThemeMode } from "../../hooks/useTheme";
import { downloadBackup, readBackup } from "../../services/backupService";
import { parseExcelFile } from "../../services/excelParser";
import { downloadSchedulePng } from "../../services/pngExporter";
import { useAcademicStore } from "../../store/useAcademicStore";
import { navigation, type AppView } from "./nav";
import { ThemeMenu, ThemeSwitch } from "./ThemeMenu";

interface HeaderProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}

type Notice = { message: string; tone: "success" | "warning" | "error" };

export function Header({ view, onNavigate, themeMode, onThemeChange }: HeaderProps) {
  const excelRef = useRef<HTMLInputElement>(null);
  const backupRef = useRef<HTMLInputElement>(null);
  const overflowRef = useRef<HTMLDetailsElement>(null);
  const [notice, setNotice] = useState<Notice>();
  const { catalog, enrolled, exams, calculatorGrades, importPlan, replaceState } = useAcademicStore();

  const closeOverflow = () => overflowRef.current?.removeAttribute("open");

  const importExcel = async (file?: File) => {
    if (!file) return;
    try {
      const result = await parseExcelFile(file);
      if (!result.subjects.length && !result.exams.length) {
        const details = result.diagnostics
          .map(({ sheet, message, detectedColumns }) =>
            `${sheet}: ${message}${detectedColumns.length ? ` Columnas detectadas: ${detectedColumns.join(", ")}` : ""}`,
          )
          .join(" ");
        setNotice({ message: details || `No se reconoció contenido importable en ${result.sheetsScanned} hojas.`, tone: "error" });
        return;
      }
      importPlan(result.subjects, result.exams);
      const warningSummary = result.diagnostics.length
        ? ` Avisos: ${result.diagnostics
            .map(({ sheet, message, detectedColumns }) =>
              `${sheet}: ${message}${detectedColumns.length ? ` Columnas detectadas: ${detectedColumns.join(", ")}` : ""}`,
            )
            .join(" ")}`
        : "";
      setNotice({
        message: `Se importaron ${result.subjects.length} secciones y ${result.exams.length} exámenes de ${result.sheetsScanned} hojas.${warningSummary}`,
        tone: result.diagnostics.length ? "warning" : "success",
      });
    } catch (error) {
      setNotice({
        message: error instanceof Error ? `No se pudo leer el archivo Excel: ${error.message}` : "No se pudo leer el archivo Excel.",
        tone: "error",
      });
    }
  };

  const importBackup = async (file?: File) => {
    if (!file) return;
    try {
      const backup = await readBackup(file);
      replaceState(backup.catalog, backup.enrolled, backup.exams, backup.calculatorGrades);
      setNotice({
        message: `Respaldo restaurado: ${backup.catalog.length} secciones, ${backup.enrolled.length} materias y ${backup.exams.length} exámenes.`,
        tone: "success",
      });
    } catch (error) {
      setNotice({ message: error instanceof Error ? error.message : "No se pudo importar el respaldo.", tone: "error" });
    }
  };

  const download = () => downloadBackup(catalog, enrolled, exams, calculatorGrades);
  const goHome = () => onNavigate("explore");

  return (
    <>
      <header className="app-header">
        <a
          className="brand"
          href="#contenido"
          aria-label="Poli Manager, ir a Explorar"
          onClick={(event) => {
            event.preventDefault();
            goHome();
          }}
        >
          <span className="brand-mark" aria-hidden="true">PM</span>
          <span className="brand-text">
            <strong>Poli</strong>
            <small>Manager académico</small>
          </span>
        </a>
        <div className="header-actions">
          <ThemeMenu mode={themeMode} onChange={onThemeChange} />
          <button
            className="icon-button"
            title="Importar planilla Excel"
            aria-label="Importar planilla Excel"
            onClick={() => excelRef.current?.click()}
          >
            <FileSpreadsheet size={19} />
          </button>
          <details className="overflow-menu" ref={overflowRef}>
            <summary className="icon-button" aria-label="Más acciones" title="Más acciones">
              <MoreHorizontal size={19} />
            </summary>
            <div className="menu-popover menu-popover-end" role="menu">
              <button
                className="menu-item"
                role="menuitem"
                onClick={() => {
                  closeOverflow();
                  backupRef.current?.click();
                }}
              >
                <Upload size={16} />
                <span>Restaurar respaldo</span>
              </button>
              <button
                className="menu-item"
                role="menuitem"
                onClick={() => {
                  closeOverflow();
                  download();
                }}
              >
                <Download size={16} />
                <span>Descargar respaldo</span>
              </button>
              {enrolled.length > 0 && (
                <button
                  className="menu-item"
                  role="menuitem"
                  onClick={() => {
                    closeOverflow();
                    try {
                      downloadSchedulePng(enrolled.map(({ subject }) => subject));
                    } catch (error) {
                      setNotice({
                        message: error instanceof Error ? error.message : "No se pudo exportar la imagen.",
                        tone: "error",
                      });
                    }
                  }}
                >
                  <ImageIcon size={16} />
                  <span>Descargar horario PNG</span>
                </button>
              )}
              <div className="menu-attribution" role="group" aria-label="Acerca de Poli Manager">
                <p>
                  Desarrollado por{" "}
                  <a href="https://github.com/rod1r" target="_blank" rel="noreferrer" role="menuitem">
                    Rodrigo Cubilla
                  </a>
                </p>
                <p>Proyecto personal independiente, sin afiliación oficial con la FP-UNA.</p>
              </div>
            </div>
          </details>
        </div>
      </header>

      <aside className="rail" aria-label="Barra lateral">
        <div className="rail-brand">
          <a
            className="brand"
            href="#contenido"
            aria-label="Poli Manager, ir a Explorar"
            onClick={(event) => {
              event.preventDefault();
              goHome();
            }}
          >
            <span className="brand-mark" aria-hidden="true">PM</span>
            <span className="brand-text">
              <strong>Poli</strong>
              <small>Manager académico</small>
            </span>
          </a>
        </div>

        <nav className="rail-nav" aria-label="Navegación principal">
          {navigation.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={`rail-link ${view === id ? "is-active" : ""}`}
              onClick={() => onNavigate(id)}
              aria-current={view === id ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={view === id ? 2.1 : 1.7} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="rail-foot">
          <p className="rail-label">Datos</p>
          <button className="btn btn-primary btn-block" onClick={() => excelRef.current?.click()}>
            <FileSpreadsheet size={16} />
            Importar planilla
          </button>
          <button className="btn btn-ghost btn-block" onClick={() => backupRef.current?.click()}>
            <Upload size={16} />
            Restaurar respaldo
          </button>
          <button className="btn btn-ghost btn-block" onClick={download}>
            <Download size={16} />
            Descargar respaldo
          </button>

          <div className="rail-theme">
            <p className="rail-label">Tema</p>
            <ThemeSwitch mode={themeMode} onChange={onThemeChange} />
          </div>

          <p className="rail-meta">
            {enrolled.length} materias · {exams.length} exámenes
          </p>
        </div>
      </aside>

      {notice && (
        <div className={`toast is-${notice.tone}`} role="status" aria-live="polite">
          {notice.tone === "success" ? <CheckCircle2 size={18} /> : notice.tone === "warning" ? <AlertTriangle size={18} /> : <XCircle size={18} />}
          <span>{notice.message}</span>
          <button className="toast-close" aria-label="Cerrar aviso" onClick={() => setNotice(undefined)}>
            <X size={16} />
          </button>
        </div>
      )}

      <input
        ref={excelRef}
        hidden
        type="file"
        accept=".xlsx,.xls"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void importExcel(file);
        }}
      />
      <input
        ref={backupRef}
        hidden
        type="file"
        accept=".json,application/json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void importBackup(file);
        }}
      />
    </>
  );
}
