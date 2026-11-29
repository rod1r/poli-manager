import { parseTimeRange } from "../../domain/schedule";
import { dayAbbreviation, formatClock, todayDay, weekDates } from "../../lib/format";
import { getWeekBounds, subjectTone } from "../../lib/insights";
import { DAYS, type Subject } from "../../types/catalog";

const HOUR_HEIGHT = 44;

export function WeeklyGrid({
  subjects,
  conflictIds = new Set<string>(),
  now,
}: {
  subjects: Subject[];
  conflictIds?: Set<string>;
  now: Date;
}) {
  const blocks = subjects
    .filter(({ onlyFinal }) => !onlyFinal)
    .flatMap((subject) =>
      subject.schedule.flatMap((block) => {
        const interval = parseTimeRange(block.time);
        if (!interval) return [];
        return [{ subject, block, start: interval.start, end: interval.end }];
      }),
    );

  if (!blocks.length) {
    return <div className="empty-inline">Las materias agregadas no tienen bloques semanales registrados.</div>;
  }

  const bounds = getWeekBounds(subjects);
  const totalHeight = ((bounds.end - bounds.start) / 60) * HOUR_HEIGHT;
  const today = todayDay(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNow = today !== undefined && nowMinutes >= bounds.start && nowMinutes <= bounds.end;
  const nowTop = ((nowMinutes - bounds.start) / 60) * HOUR_HEIGHT;
  const dates = weekDates(now);

  return (
    <div className="week-grid">
      <div className="week-grid-head">
        <div className="week-grid-gutter" aria-hidden="true" />
        {DAYS.map((day, index) => (
          <div className={`week-day-head ${day === today ? "is-today" : ""}`} key={day}>
            <span className="week-day-name">{dayAbbreviation(day)}</span>
            <span className="week-day-date mono">{dates[index].getDate()}</span>
          </div>
        ))}
      </div>

      <div className="week-grid-body" style={{ height: totalHeight }}>
        <div className="week-hours" aria-hidden="true">
          {bounds.hours.map((minute) => (
            <span key={minute} style={{ top: ((minute - bounds.start) / 60) * HOUR_HEIGHT }}>
              {formatClock(minute)}
            </span>
          ))}
        </div>

        {DAYS.map((day) => {
          const dayBlocks = blocks.filter((entry) => entry.block.day === day).sort((a, b) => a.start - b.start);
          return (
            <div className={`week-col ${day === today ? "is-today" : ""}`} key={day}>
              {dayBlocks.map((entry, index) => {
                const top = ((entry.start - bounds.start) / 60) * HOUR_HEIGHT;
                const height = Math.max(((entry.end - entry.start) / 60) * HOUR_HEIGHT - 2, 24);
                const conflict = conflictIds.has(entry.subject.id);
                return (
                  <article
                    key={`${entry.subject.id}-${index}`}
                    className={`week-block tone-${subjectTone(entry.subject.id)} ${conflict ? "is-conflict" : ""}`}
                    style={{ top, height }}
                    title={`${entry.subject.name} · ${formatClock(entry.start)}–${formatClock(entry.end)}${
                      entry.block.room ? ` · ${entry.block.room}` : ""
                    }`}
                  >
                    <strong>{entry.subject.name}</strong>
                    <span className="week-block-time mono">
                      {formatClock(entry.start)}–{formatClock(entry.end)}
                    </span>
                    {entry.block.room && <span className="week-block-room">{entry.block.room}</span>}
                  </article>
                );
              })}
            </div>
          );
        })}

        {showNow && (
          <div className="week-now" style={{ top: nowTop }} aria-label={`Hora actual: ${formatClock(nowMinutes)}`}>
            <span>Ahora {formatClock(nowMinutes)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
