import { useState } from "react";
import { BottomNav } from "./components/layout/BottomNav";
import { Header } from "./components/layout/Header";
import type { AppView } from "./components/layout/nav";
import { ExplorerView } from "./components/explorer/ExplorerView";
import { ScheduleView } from "./components/schedule/ScheduleView";
import { GradesView } from "./components/grades/GradesView";
import { useTheme } from "./hooks/useTheme";
import "./styles.css";

export default function App() {
  const [view, setView] = useState<AppView>("explore");
  const theme = useTheme();

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Header
        view={view}
        onNavigate={setView}
        themeMode={theme.mode}
        onThemeChange={theme.setMode}
      />
      <main className="main-content" id="contenido" tabIndex={-1}>
        {view === "explore" && <ExplorerView />}
        {view === "schedule" && <ScheduleView onNavigate={setView} />}
        {view === "grades" && <GradesView onNavigate={setView} />}
        <footer className="app-attribution">
          <p>
            Desarrollado por{" "}
            <a href="https://github.com/rod1r" target="_blank" rel="noreferrer">
              Rodrigo Cubilla
            </a>
          </p>
          <p>Proyecto personal independiente, sin afiliación oficial con la FP-UNA.</p>
        </footer>
      </main>
      <BottomNav view={view} onChange={setView} />
    </div>
  );
}
