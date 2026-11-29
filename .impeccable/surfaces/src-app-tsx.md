---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/components/schedule/ScheduleView.tsx","src/components/explorer/ExplorerView.tsx","src/components/grades/GradesView.tsx"]
---

# App shell — Poli Manager

## Scope

The whole application shell and its three views: Explorar, Mi Horario (Semana / Exámenes) and Notas y asistencia. Mobile-first with a desktop adaptation. The shell owns navigation, import/respaldo actions, theme, page headers, empty states and the shared surface language.

## Mode

Operate. The visitor completes a daily task: read the schedule, check the next exam, count absences and simulate a grade. Familiar affordances, scanability and state clarity outrank expression.

## Audience and job

FP-UNA students, mostly on a phone with the PWA installed, between classes or on campus; also on desktop when planning the semester. They need to know what class is now or next, when the next exam is, how many absences remain and what grade they need.

## Action / task

Answer the three daily questions in seconds; add, edit or delete an exam; import the official spreadsheet; restore or download a backup; adjust attendance and grades. Every primary action must be reachable with one thumb on a 390 px screen.

## Proof / content

Realistic synthetic catalog, schedules and exams, clearly labelled as demo data. No invented testimonials, usage metrics or institutional claims. The Excel parser, the localStorage schema (`fpuna-manager-state`, v3) and relative paths stay intact; the PWA manifest and service worker preserve install and offline behaviour.

## Constraints

100 % offline after first load; no backend, account or telemetry. WCAG 2.2 AA, visible focus, 44 px targets, reduced motion, light and dark themes. Spanish of Paraguay. The UI must fit 320–1440 px without horizontal overflow.

## Chosen direction

The category standard, chosen explicitly as the standing exit. A precise academic productivity app measured against Linear (precision and state), Things 3 (calm hierarchy and typography) and Apple Calendar (calendar clarity). Conventions embraced without irony, ornament or smuggled quirk. Craft lives in spacing, type, states, data density and the current-time behaviour.

## Memorable moment

The "Hoy" panel and the current-time line in the weekly grid: the app answers the daily question before the first scroll, and the timetable visibly moves with the day. One authored moment, not scattered effects.

## Unresolved decisions

None. The PWA manifest keeps its existing colours by explicit request.

## Direction contract

THESIS: Una agenda académica de precisión: la convención de una app de productividad, ejecutada con la densidad y el acabado de Linear, la calma de Things 3 y la claridad de Apple Calendar. Rechaza la tarjeta decorativa y el dashboard de métricas; cada elemento responde a una tarea.

OWN-WORLD: Papel cálido muy claro y superficies blancas en claro; grafito y superficies profundas en oscuro. Un azul profundo como único acento de acción, con ámbar, verde y rojo reservados para estado. Reglas de 1 px, radios de 8–16 px, una sola sombra suave, Archivo para la voz y Roboto Mono solo para horas, fechas y cifras.

STORY: El estudiante abre y en un vistazo sabe qué clase tiene ahora, cuándo es el próximo examen y cuántas ausencias le quedan; en dos toques agrega una materia o edita un examen. La app se siente rápida, quieta y confiable, no un tablero que hay que interpretar.

FIRST VIEWPORT: En móvil, barra superior compacta con FP, tema e importar; bloque "Hoy" con próxima clase, próximo examen y asistencia; debajo, selector de día y agenda del día actual. En escritorio, rail de 232 px, contenido de 1180 px, "Hoy" en tres columnas separadas por reglas y grilla semanal con eje horario y línea de ahora. La acción primaria es "Importar planilla" cuando no hay materias y "Agregar examen" en la agenda.

FORM: The category standard, chosen as the standing exit; seed: none (pinned: "La app estándar").

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
