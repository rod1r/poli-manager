import { useState } from "react";
import { parseTimeRange } from "../../domain/schedule";
import { dayAbbreviation, formatClock, isSameDay, todayDay, weekDates } from "../../lib/format";
import { subjectTone } from "../../lib/insights";
import { DAYS, type Day, type Subject } from "../../types/catalog";

interface Entry {
  subject: Subject;
  day: Day;
  time: string;
  room?: string;
  start: number;
  end: number;
}

export function DayAgenda({
  subjects,
  conflictIds = new Set<string>(),
  now,
}: {
  subjects: Subject[];
  conflictIds?: Set<string>;
  now: Date;
}) {
  const [selected, setSelected] = useState<Day>(() => todayDay(new Date()) ?? "Lunes");
  const today = todayDay(now);
  const dates = weekDates(now);
  const selectedDate = dates[DAYS.indexOf(selected)];
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const entries: Entry[] = subjects
    .filter(({ onlyFinal }) => !onlyFinal)
    .flatMap((subject) =>
      subject.schedule.flatMap((block) => {
        const interval = parseTimeRange(block.time);
        if (!interval) return [];
        return [{ subject, day: block.day, time: block.time, room: block.room, start: interval.start, end: interval.end }];
      }),
    );

  const dayEntries = entries
    .filter((entry) => entry.day === selected)
    .sort((a, b) => a.start - b.start);

  return (
    <section className="day-agenda" aria-label="Agenda del día">
      <div className="day-picker" role="tablist" aria-label="Elegir día">
        {DAYS.map((day, index) => {
          const date = dates[index];
          const isToday = day === today;
          return (
            <button
              key={day}
              className={`day-pick ${selected === day ? "is-active" : ""} ${isToday ? "is-today" : ""}`}
              role="tab"
              aria-selected={selected === day}
              onClick={() => setSelected(day)}
            >
              <span className="day-pick-dow">{dayAbbreviation(day)}</span>
              <span className="day-pick-dom mono">{date.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="day-list" role="tabpanel" aria-label={`Clases del ${selected.toLocaleLowerCase("es")}`}>
        {dayEntries.length ? (
          dayEntries.map((entry, index) => {
            const current =
              isSameDay(now, selectedDate) && entry.start <= nowMinutes && nowMinutes < entry.end;
            const conflict = conflictIds.has(entry.subject.id);
            return (
              <article
                key={`${entry.subject.id}-${index}`}
                className={`day-row tone-${subjectTone(entry.subject.id)} ${current ? "is-current" : ""} ${
                  conflict ? "is-conflict" : ""
                }`}
              >
                <div className="day-row-time mono">
                  <span>{formatClock(entry.start)}</span>
                  <span className="day-row-time-end">{formatClock(entry.end)}</span>
                </div>
                <div className="day-row-bar" aria-hidden="true" />
                <div className="day-row-main">
                  <div className="day-row-title">
                    <h3>{entry.subject.name}</h3>
                    {current && <span className="badge badge-success">Ahora</span>}
                    {conflict && <span className="badge badge-danger">Choque</span>}
                  </div>
                  <p>
                    {[entry.room, entry.subject.section ? `Sección ${entry.subject.section}` : entry.subject.career]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </article>
            );
          })
        ) : (
          <div className="day-empty">
            <p>Sin clases el {selected.toLocaleLowerCase("es")}.</p>
            <span>Elegí otro día o agregá una materia desde Explorar.</span>
          </div>
        )}
      </div>
    </section>
  );
}
