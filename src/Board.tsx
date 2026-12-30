import { formatScoreDate, type ScoreRow } from "./game/leaderboard";
import { animalFor } from "./storage";

export function Board<L extends string>({
  level,
  levels,
  rows,
  onLevel,
  onHome,
  onPlay,
}: {
  level: L;
  levels: { id: L; label: string }[];
  rows: ScoreRow<L>[];
  onLevel: (level: L) => void;
  onHome: () => void;
  onPlay: () => void;
}) {
  const label = levels.find((entry) => entry.id === level)?.label ?? "";
  return (
    <section className="screen">
      <button type="button" className="back" onClick={onHome}>
        Home
      </button>
      <h1>Leaderboard</h1>
      <p className="lede">Top 10 on this browser.</p>
      <div className="toggles" role="tablist" aria-label="Level">
        {levels.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={entry.id === level}
            onClick={() => onLevel(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p>No scores on {label} yet.</p>
      ) : (
        <ol className="board">
          {rows.map((row) => {
            const animal = animalFor(row.animalId);
            return (
              <li key={row.id}>
                <span className="avatar" aria-hidden="true">
                  {animal.emoji}
                </span>
                <span className="board-name">
                  {animal.label} {row.name}
                </span>
                <span className="board-score">{row.score}</span>
                <span className="board-date">{formatScoreDate(row.at)}</span>
              </li>
            );
          })}
        </ol>
      )}
      <button type="button" className="primary" onClick={onPlay}>
        Play
      </button>
    </section>
  );
}
