import { useMemo } from "react";
import {
  calculateGrade,
  calculatePEP,
  minimumFinalScores,
  minimumPartialScore,
  minimumRecoveryScore,
} from "../../domain/grades";
import type { GradeInputs } from "../../types/academic";

const scoreValue = (value: number | null | undefined) => (value === undefined || value === null ? "" : value);

export function GradeSimulator({ grades, onChange }: { grades: GradeInputs; onChange: (patch: Partial<GradeInputs>) => void }) {
  const pep = calculatePEP(grades);
  const result = calculateGrade(pep, grades.finalExam);
  const inverse = useMemo(
    () =>
      grades.p1 !== undefined
        ? minimumPartialScore(grades.p1, grades.tps, {
            weightParciales: grades.weightParciales,
            weightTPs: grades.weightTPs,
          })
        : undefined,
    [grades.p1, grades.tps, grades.weightParciales, grades.weightTPs],
  );
  const recoveryMinimum = useMemo(() => minimumRecoveryScore(grades), [grades]);
  const updateScore = (key: "p1" | "p2" | "finalExam" | "recoveryScore", value: string) => {
    const score = value === "" ? undefined : Math.max(0, Math.min(100, Number(value)));
    if (key === "p1") onChange({ p1: score });
    else if (key === "p2") onChange({ p2: score });
    else if (key === "finalExam") onChange({ finalExam: score });
    else onChange({ recoveryScore: score });
  };

  return (
    <section className="surface calculator">
      <div className="calc-head">
        <div>
          <p className="eyebrow">Simulador</p>
          <h2>Calculadora general</h2>
          <p>
            PEP = {grades.weightParciales} % parciales + {grades.weightTPs} % trabajos prácticos
          </p>
        </div>
        <div className="calc-pep">
          <span>PEP</span>
          <strong className="mono">{pep ?? "—"}</strong>
        </div>
      </div>

      <div className="calc-body">
        <div className="calc-columns">
          <div className="calc-column">
            <div className="calc-section">
              <div className="calc-section-head">
                <h3>Puntajes</h3>
                <span>Escala 0–100</span>
              </div>
              <div className="score-grid">
                <label className="field">
                  <span className="field-label">P1</span>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    max="100"
                    value={scoreValue(grades.p1)}
                    onChange={(event) => updateScore("p1", event.target.value)}
                  />
                </label>
                <label className="field">
                  <span className="field-label">P2</span>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    max="100"
                    value={scoreValue(grades.p2)}
                    onChange={(event) => updateScore("p2", event.target.value)}
                  />
                </label>
                {grades.tps.map((score, index) => (
                  <label className="field" key={index}>
                    <span className="field-label">TP{index + 1}</span>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      max="100"
                      value={scoreValue(score)}
                      onChange={(event) => {
                        const next = [...grades.tps];
                        next[index] =
                          event.target.value === "" ? undefined : Math.max(0, Math.min(100, Number(event.target.value)));
                        onChange({ tps: next });
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>

            {grades.p1 !== undefined && grades.tps.every((score) => score !== undefined) && (
              <p className="simulation-note">
                {inverse !== undefined ? (
                  <>
                    Con P1 y los TPs actuales, necesitás al menos <strong>{inverse}</strong> puntos en P2 para alcanzar
                    PEP 60.
                  </>
                ) : (
                  <>No es posible alcanzar PEP 60 con estos puntajes.</>
                )}
              </p>
            )}

            {pep !== undefined && (
              <div className={`calc-status ${pep >= 60 ? "is-success" : "is-danger"}`}>
                {pep >= 60 ? "Habilitado académicamente: PEP ≥ 60" : "No habilitado: se requiere PEP ≥ 60"}
              </div>
            )}
          </div>

          <div className="calc-column">
            <div className="calc-section">
              <div className="calc-section-head">
                <h3>Pesos</h3>
                <span>Deben sumar 100 %</span>
              </div>
              <div className="weight-row">
                <label className="field">
                  <span className="field-label">Peso parciales (%)</span>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    max="100"
                    value={grades.weightParciales}
                    onChange={(event) => {
                      const value = Math.max(0, Math.min(100, Number(event.target.value) || 0));
                      onChange({ weightParciales: value, weightTPs: 100 - value });
                    }}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Peso TPs (%)</span>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    max="100"
                    value={grades.weightTPs}
                    onChange={(event) => {
                      const value = Math.max(0, Math.min(100, Number(event.target.value) || 0));
                      onChange({ weightTPs: value, weightParciales: 100 - value });
                    }}
                  />
                </label>
              </div>
              {grades.weightParciales + grades.weightTPs !== 100 && (
                <p className="field-error">Los pesos deben sumar 100 %.</p>
              )}
            </div>

            <label className="checkbox">
              <input
                type="checkbox"
                checked={grades.recoveryEnabled}
                onChange={(event) => onChange({ recoveryEnabled: event.target.checked })}
              />
              <span>Habilitar examen recuperatorio</span>
            </label>

            {grades.recoveryEnabled && (
              <>
                <div className="recovery-row">
                  <label className="field">
                    <span className="field-label">Reemplaza</span>
                    <select
                      className="select"
                      value={grades.recoveryTarget}
                      onChange={(event) => onChange({ recoveryTarget: event.target.value as GradeInputs["recoveryTarget"] })}
                    >
                      <option value="lowest">Parcial de menor puntaje</option>
                      <option value="p1">P1</option>
                      <option value="p2">P2</option>
                    </select>
                  </label>
                  <label className="field">
                    <span className="field-label">Nota recuperatorio</span>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      max="100"
                      value={scoreValue(grades.recoveryScore)}
                      onChange={(event) => updateScore("recoveryScore", event.target.value)}
                    />
                  </label>
                </div>

                {grades.p1 !== undefined &&
                  grades.p2 !== undefined &&
                  grades.tps.every((score) => score !== undefined) && (
                    <p className="simulation-note">
                      {recoveryMinimum !== undefined ? (
                        <>
                          Puntaje mínimo de recuperatorio para alcanzar PEP 60: <strong>{recoveryMinimum}</strong>.
                        </>
                      ) : (
                        <>No es posible alcanzar PEP 60 con el recuperatorio.</>
                      )}
                    </p>
                  )}
              </>
            )}
          </div>
        </div>

        <div className="calc-final">
          <label className="field">
            <span className="field-label">Examen final (EF)</span>
            <input
              className="input"
              type="number"
              min="0"
              max="100"
              value={scoreValue(grades.finalExam)}
              onChange={(event) => updateScore("finalExam", event.target.value)}
            />
          </label>
          <div className="calc-rp">
            <span>RP</span>
            <strong className="mono">{result.rp ?? "—"}</strong>
            <small>
              Nota {result.grade} · {result.label}
            </small>
          </div>
        </div>

        {pep !== undefined && pep >= 60 ? (
          <div className="table-wrap">
            <p className="table-caption">Puntaje mínimo requerido en EF para cada calificación</p>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Calificación</th>
                  <th>Nota mínima EF</th>
                </tr>
              </thead>
              <tbody>
                {minimumFinalScores(pep).map((target) => (
                  <tr key={target.grade}>
                    <td>
                      {target.grade} · {target.label}
                    </td>
                    <td className="num">{target.score ?? "No alcanzable"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="simulation-note">El simulador de EF estará disponible cuando el PEP alcance 60.</p>
        )}
      </div>
    </section>
  );
}
