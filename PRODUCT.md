# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Estudiantes de la Facultad Politécnica de la Universidad Nacional de Asunción (FP-UNA). La consultan a diario, principalmente desde el teléfono con la PWA instalada, entre clases y en el campus, y también desde computadora para planificar el semestre. Su trabajo: saber qué clase tienen ahora o después, cuándo es el próximo examen, cuántas ausencias les quedan y qué nota necesitan.

## Product Purpose

Poli Manager convierte las planillas oficiales de la facultad en una agenda académica personal que funciona sin conexión. Reúne horario semanal, fechas de exámenes, control de asistencia y simulación de calificaciones en una sola app local. El éxito es responder en segundos, con una sola mano y sin distracciones, las preguntas que un estudiante se hace todos los días.

## Positioning

Importa las planillas `.xlsx` / `.xls` oficiales directamente en el navegador, sin cuenta, sin servidor y sin subir datos, y cruza esa información con la elegibilidad de asistencia y la nota final. Ningún servicio en la nube puede ofrecer esa combinación con los datos alojados únicamente en el dispositivo del estudiante.

## Operating Context

- Planillas Excel oficiales de la facultad con encabezados de varias filas, celdas combinadas, fechas seriales y horarios en formato Excel.
- Secciones identificadas por sede, carrera, énfasis, semestre, turno, aula y docente.
- Semestres de aproximadamente 16 semanas; asistencia medida contra umbrales del 70 % y 50 % para habilitar el 1.er y 2.º examen final.
- Uso en el campus, con luz variable, interrupciones y conexión inestable; la app debe abrir y responder sin red.
- Español de Paraguay, con registro cercano y directo.

## Capabilities and Constraints

- Importación de planillas `.xlsx` / `.xls` y restauración/descarga de respaldos JSON.
- Catálogo de secciones, horario semanal, agenda de exámenes editable, asistencia por materia y calculadora de PEP/RP/nota.
- Persistencia exclusiva en `localStorage` (clave `fpuna-manager-state`, versión 3) y migración de datos previos.
- PWA con rutas relativas y `public/manifest.json` / `public/sw.js` que mantienen los contratos de instalación y uso sin conexión.
- Sin backend, sin autenticación, sin telemetría y sin servicios externos en tiempo de ejecución.
- El parser de Excel, el esquema de datos y la lógica de dominio existentes no deben alterarse; solo se permiten helpers derivados de presentación.
- La app debe funcionar instalada en Android/iOS y en navegadores de escritorio modernos.

## Brand Commitments

- Nombre: Poli Manager. Monograma "PM" como señal de identidad.
- Tono: académico, preciso y cercano; sin gamificación, sin hype y sin lenguaje corporativo.
- Idioma: español de Paraguay.
- Dirección visual: la app estándar de la categoría, elegida explícitamente como salida permanente. Se ejecuta sin ironía ni motivos ornamentales; el nivel de craft se mide contra Linear, Things 3 y Apple Calendar.

## Evidence on Hand

- Código funcional de la aplicación y un catálogo sintético de 19 secciones y 25 exámenes de demostración (`src/data/sampleCatalog.ts`), claramente marcado en la interfaz.
- No hay testimonios, métricas de uso, capturas de producto ni datos reales de estudiantes. No deben inventarse.

## Product Principles

1. Responder en segundos: la información más urgente primero y sin pasos extra.
2. El offline es una condición, no una función: nada esencial depende de la red.
3. La planilla oficial manda: la app ordena y deriva, no reinterpreta los datos de la facultad.
4. Urgencia sin alarma: el estado se lee de un vistazo, sin saturar ni culpar.
5. Una mano, un pulgar: cada acción importante se alcanza y se toca cómodamente en el teléfono.

## Accessibility & Inclusion

- Objetivo WCAG 2.2 AA: contraste legible en claro y oscuro, foco visible, navegación por teclado y etiquetas accesibles.
- Objetivos táctiles de al menos 44 × 44 px y respeto por `prefers-reduced-motion`.
- La información nunca depende solo del color: cada estado lleva texto o icono.
