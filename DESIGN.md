# Diseño — FP-UNA Manager

Dirección: **La app estándar**. Una herramienta de productividad académica de precisión, con las convenciones de su categoría —jerarquía tipográfica clara, datos tabulares, estados semánticos— sin motivos ornamentales ni ironía. El listón de craft es Linear, Things 3 y Apple Calendar: silencio visual, densidad bien administrada y microinteracciones que confirman sin llamar la atención.

La app se usa de pie, entre clases y con una mano. Cada pantalla responde primero la pregunta más urgente y deja el resto a un gesto de distancia.

---

## Paleta

El fondo es un papel cálido, no blanco puro; las superficies se separan por elevación, no por bordes gruesos. El azul de acento se reserva para la acción primaria, la selección y el foco. Los estados usan verde, ámbar y rojo solo cuando significan algo.

### Claro

| Token | Valor | Uso |
| --- | --- | --- |
| `--canvas` | `#f5f4f0` | Fondo de la aplicación |
| `--surface` | `#ffffff` | Tarjetas, rail, hojas |
| `--surface-raised` | `#fcfbf8` | Superficies elevadas dentro de tarjetas |
| `--surface-muted` | `#efeee9` | Controles segmentados, campos inactivos |
| `--surface-sunken` | `#e8e6df` | Pistas de medidores, zonas hundidas |
| `--ink` | `#17191c` | Texto principal |
| `--ink-muted` | `#5c6166` | Texto secundario |
| `--ink-subtle` | `#6b7075` | Metadatos de tercer nivel |
| `--line` | `#e4e1d9` | Bordes y separadores |
| `--line-strong` | `#cfcbc1` | Bordes de controles |
| `--accent` | `#2f5bea` | Acción primaria, selección, enlaces |
| `--accent-soft` | `#e9eefd` | Fondo de selección y chips de acento |
| `--success` | `#1e7a4c` | Habilitado, PEP ≥ 60 |
| `--warning` | `#8a5a12` | Solo 2.º final, avisos |
| `--danger` | `#b3372b` | Sin derecho, choques, exámenes próximos |

### Oscuro

| Token | Valor |
| --- | --- |
| `--canvas` | `#0f1113` |
| `--surface` | `#17191c` |
| `--surface-raised` | `#1d2024` |
| `--surface-muted` | `#22262a` |
| `--ink` | `#f1f0eb` |
| `--ink-muted` | `#a6aaaf` |
| `--line` | `#2a2e33` |
| `--accent` | `#8fa8ff` |
| `--accent-ink` | `#0f1113` |
| `--success` | `#63c68f` |
| `--warning` | `#e0b264` |
| `--danger` | `#f08c7e` |

El tema sigue `prefers-color-scheme` por defecto y puede fijarse en Automático, Claro u Oscuro desde el menú del header o el segmentado del rail. La elección se guarda en `localStorage` (`fpuna-theme`). `index.html` aplica el tema antes del primer paint para evitar el destello blanco.

### Tintes por materia

Seis tonos estables asignados por hash del id de la sección, para que una materia conserve su color entre vistas y sesiones:

| Tono | Claro | Oscuro | Punto |
| --- | --- | --- | --- |
| `tone-0` azul | `#e8eefc` | `#1b2438` | `#2f5bea` / `#8fa8ff` |
| `tone-1` verde | `#e4f1e8` | `#182a20` | `#2e7d54` / `#63c68f` |
| `tone-2` ámbar | `#f8eedc` | `#2a2214` | `#a06a18` / `#e0b264` |
| `tone-3` violeta | `#eee9f9` | `#241f33` | `#6d4bc2` / `#b9a3f5` |
| `tone-4` verde azulado | `#e3f0ef` | `#16292a` | `#2b7a78` / `#72c9c4` |
| `tone-5` rosa | `#f9e8e8` | `#2b1b1b` | `#b34a4a` / `#f08c7e` |

El color nunca es el único portador de información: siempre va acompañado de nombre, hora o etiqueta.

---

## Tipografía

Dos familias variables, autoalojadas en `src/assets/fonts` y precargadas desde `index.html` para que la PWA siga funcionando sin conexión.

- **Archivo** (100–900) — voz de la interfaz. Títulos con tracking negativo (`-0.02em` a `-0.035em`), cuerpo a `14.5px` con interlineado `1.55`.
- **Roboto Mono** (100–700) — horas, fechas, porcentajes, notas y cifras. Siempre con `font-variant-numeric: tabular-nums` para que los números no bailen al actualizarse.

Escala:

| Token | Tamaño | Uso |
| --- | --- | --- |
| `--text-xs` | 11 px | Etiquetas en mayúsculas, metadatos mono |
| `--text-sm` | 12.5 px | Texto secundario, ayudas |
| `--text-base` | 14.5 px | Cuerpo |
| `--text-md` | 16 px | Campos y énfasis |
| `--text-lg` | 18 px | Títulos de sección |
| `--text-xl` | 22 px | Títulos de tarjeta |
| `--text-2xl` | 28 px | Cifras de resumen |
| `--text-display` | `clamp(28px, 3.4vw, 38px)` | Título de página |

Los números grandes de “Hoy” (hora de la próxima clase, día del examen, porcentaje de asistencia) usan la escala display en mono y son el ancla visual de la pantalla.

---

## Espaciado, forma y movimiento

- Retícula de 4 px: `--space-1` (4) a `--space-10` (64). Las vistas respiran con `24–32 px` entre bloques.
- Radios: 4/8/12/16/20 px y píldora. Tarjetas con `12 px`, controles con `8 px`.
- Sombras en tres niveles, muy bajas; la jerarquía se construye con superficie y línea, no con sombra.
- Movimiento: `120 ms` para hover y foco, `180 ms` para cambios de estado, `260 ms` para hojas y menús. Curva `cubic-bezier(0.2, 0.7, 0.2, 1)`. Todo se anula con `prefers-reduced-motion`.
- Objetivos táctiles mínimos de `44 px` (`--tap`) en botones, enlaces de acción, días, campos y cierres.

---

## Estructura

### Móvil (< 960 px)

- **Header compacto** de 56 px: monograma FP, menú de tema, importar planilla y menú de desborde (restaurar/descargar respaldo y horario PNG).
- **Barra inferior** de 64 px con tres destinos: Explorar, Horario, Notas. El ítem activo usa acento y peso mayor.
- Contenido a ancho completo con `16 px` de margen y espacio inferior para la barra.
- En Mi Horario, el bloque **Hoy** ocupa el primer viewport; debajo aparecen el selector de día y la agenda del día. La grilla semanal se reserva para escritorio.

### Escritorio (≥ 960 px)

- **Rail fijo de 232 px** con marca, navegación, acciones de datos (importar planilla como acción primaria, restaurar y descargar respaldo), tema y un pie con el conteo de materias y exámenes.
- Contenido centrado con máximo de `1180 px` y `40–64 px` de padding.
- El header móvil desaparece; la barra inferior también.
- El bloque **Hoy** se divide en tres columnas: próxima clase, próximo examen y asistencia más ajustada.
- Mi Horario muestra la **grilla semanal** con eje horario de 06:00 a 17:00, columna del día actual resaltada y bloques de clase con tinte, hora, aula y sección.

### Puntos de quiebre

| Ancho | Cambio |
| --- | --- |
| `320 px` | Mínimo soportado; filtros a dos columnas, tarjetas apiladas |
| `640 px` | Rejillas de tarjetas a dos columnas |
| `860 px` | Calculadora y asistencia a dos columnas |
| `960 px` | Aparece el rail; se oculta el chrome móvil; grilla semanal |

---

## Vistas

### Explorar

Catálogo de secciones agrupado por semestre. Encabezado con conteo y aviso de catálogo de demostración; buscador por asignatura o docente; filtros de sede, carrera, énfasis y turno (valores por defecto “Todas/Todos”); casilla para mostrar solo materias con derecho a examen final. Cada tarjeta muestra carrera, turno y sección, nombre, docente, bloques con día/hora/aula, semestre y el botón Agregar. Al agregar, el botón se convierte en “Agregada” y la tarjeta gana un borde de acento.

### Mi Horario

- **Hoy**: tres celdas con la próxima clase (o la clase en curso, marcada “Ahora”), el próximo examen con cuenta regresiva y enlace a la agenda, y la materia con la asistencia más ajustada con su margen antes del 50 % y del 70 %.
- **Semana**: en móvil, selector de seis días (lunes a sábado) y agenda cronológica; el día actual queda marcado. En escritorio, grilla semanal con línea de “ahora” y bloques tintados.
- **Exámenes**: filtros por materia y tipo, botón Agregar examen, lista de próximos con cuenta regresiva y lista de finalizados. Cada examen se puede editar o eliminar en una hoja inferior.
- **Materias en tu horario**: lista con tinte, metadatos y acción de quitar.
- Primer arranque: bloque de primer paso con tres instrucciones y acceso directo a Explorar.

### Notas y asistencia

- **Calculadora general**: PEP con pesos de parciales y trabajos prácticos, puntajes P1/P2/TP1–TP4, recuperatorio opcional, examen final y RP con calificación. Muestra el mínimo necesario en P2 y en el recuperatorio, y la tabla de nota mínima en EF por calificación cuando el PEP alcanza 60.
- **Asistencia por materia**: tarjeta expandible con porcentaje, estado (Habilitado, Solo 2.º final, Sin derecho), medidor con umbrales en 50 % y 70 %, semanas del semestre, modo “Contar ausencias” o “Porcentaje oficial”, contador de ausencias y veredicto.

---

## Componentes

- **Botones**: primario (acento), secundario (superficie con borde), fantasma (sin fondo), peligro (texto rojo), icono (44 px). Altura mínima 44 px, foco visible de 2 px.
- **Campos**: etiqueta en mayúsculas pequeñas, control de 44 px, borde `--line-strong`, foco con anillo de acento. Los `input[type=number]` ocultan los spinners nativos.
- **Segmentado**: contenedor hundido con píldora activa en superficie y sombra baja.
- **Badges y píldoras de estado**: fondo suave del tono semántico, texto del tono fuerte, punto opcional.
- **Medidor**: pista hundida, relleno de estado, marcas en 50 % y 70 % y etiquetas mono alineadas a sus posiciones reales.
- **Hoja inferior**: formularios de examen en móvil, con overlay, foco atrapado y cierre explícito.
- **Toast**: confirmación de importación o respaldo, con tono semántico y cierre.
- **Menús**: `details/summary` para el desborde del header, con cierre al elegir una acción.

---

## Accesibilidad y ergonomía

- Un solo `h1` por vista; jerarquía de encabezados consistente.
- Enlace “Saltar al contenido” y `main` enfocable.
- `aria-current="page"` en la navegación, `role="tablist"` en los segmentados de vista, `aria-label` en todos los botones de icono.
- Estados nunca dependen solo del color: siempre hay texto (“Habilitado”, “En 4 días”, “Sin derecho”).
- Contraste de texto ≥ 4.5:1 en ambos temas; el acento oscuro sobre canvas claro y el acento claro sobre canvas oscuro se eligen para eso.
- Sin scroll horizontal entre 320 y 1440 px (verificado en 320, 360, 390 y 1440).
- Movimiento reducido respetado; `scroll-behavior: smooth` se desactiva con la preferencia.

---

## PWA y datos

- `public/manifest.json` y `public/sw.js` quedan intactos: el splash y los iconos conservan la identidad navy existente. El tema de la interfaz no altera los assets de instalación.
- El estado sigue en `localStorage` bajo `fpuna-manager-state`, versión 3, con la misma forma. Solo se agregaron helpers de presentación en `src/lib`.
- El parser de Excel, el exportador de respaldo y las rutas relativas no cambiaron de contrato.
- Las fuentes se sirven desde el bundle y se precachean con la app; no hay requests a terceros.
- `src/data/sampleCatalog.ts` contiene 19 secciones sintéticas realistas y 25 exámenes de demostración, marcados en la interfaz como “Catálogo de demostración”.

---

## Archivos

### Nuevos

| Archivo | Rol |
| --- | --- |
| `src/styles/fonts.css` | `@font-face` de Archivo y Roboto Mono |
| `src/styles/tokens.css` | Tokens de color, tipografía, espacio, radios, sombras, movimiento |
| `src/styles/base.css` | Reset, tipografía base, shell, utilidades y breakpoints |
| `src/styles/components.css` | Header, rail, botones, menús, formularios, badges, hojas, toast, medidor, tabla |
| `src/styles/views.css` | Explorar, Hoy, agenda, grilla semanal, exámenes, notas y asistencia |
| `src/hooks/useTheme.ts` | Tema automático/claro/oscuro persistido |
| `src/hooks/useNow.ts` | Reloj compartido para “ahora” y cuentas regresivas |
| `src/lib/format.ts` | Formatos de fecha, hora y duración en español |
| `src/lib/insights.ts` | Próxima clase, próximo examen, riesgo de asistencia, tono por materia |
| `src/lib/exams.ts` | Orden, agrupación y cuenta regresiva de exámenes |
| `src/components/layout/ThemeMenu.tsx` | Menú de tema y segmentado del rail |
| `src/components/layout/nav.ts` | Definición única de los tres destinos |
| `src/components/schedule/TodayPanel.tsx` | Bloque Hoy y primer arranque |
| `src/components/schedule/DayAgenda.tsx` | Selector de día y agenda móvil |
| `src/assets/fonts/*.woff2` | Archivo y Roboto Mono variables, subset latin y latin-ext |

### Reescritos

`index.html`, `src/App.tsx`, `src/styles.css`, `src/components/layout/Header.tsx`, `src/components/layout/BottomNav.tsx`, `src/components/explorer/ExplorerView.tsx`, `src/components/explorer/CourseCard.tsx`, `src/components/explorer/SemesterGroup.tsx`, `src/components/schedule/ScheduleView.tsx`, `src/components/schedule/WeeklyGrid.tsx`, `src/components/schedule/ExamTimeline.tsx`, `src/components/grades/GradesView.tsx`, `src/components/grades/SubjectGradeCard.tsx`, `src/components/grades/AttendancePanel.tsx`, `src/components/grades/GradeSimulator.tsx`, `src/services/pngExporter.ts`.

### Ajustes de datos

`src/data/sampleCatalog.ts` (19 secciones y `sampleExams`) y `src/store/useAcademicStore.ts` (los exámenes demo alimentan el estado inicial de `exams`).

### Intactos

`public/manifest.json`, `public/sw.js`, `src/services/excelParser.ts`, `src/services/backupService.ts`, `src/domain/*`, `src/types/*` y la forma persistida del estado.
