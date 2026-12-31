import { useMemo, useState } from "react";
import { Board } from "../Board";
import { flagUrl } from "../data/flags";
import { placeScore, type ScoreRow } from "../game/leaderboard";
import { streakScore } from "../game/points";
import { SpeakerIcon, StarIcon } from "../icons";
import { playCheer, playRetry } from "../sound";
import { feedbackSpeech, footballSpeech, speak } from "../speech";
import { animalFor, loadFootballScores, saveFootballScores, type Player, type Settings } from "../storage";
import { officialBadgeUrl } from "./badges";
import { COUNTRIES, type Club } from "./clubs";
import { FOOTBALL_LEVELS, FOOTBALL_ORDER, nextFootballLevel, type FootballLevel } from "./levels";
import { ClubBadge, describeKit, KitPicture } from "./Pictures";
import { buildRound, ROUND_KINDS, type Question } from "./round";

export type FootballStart = "levels" | "board";

type Screen = "levels" | "play" | "result" | "board";

type Round = {
  level: FootballLevel;
  questions: Question[];
  index: number;
  score: number;
  right: number;
  streak: number;
  gained: number;
  phase: "ask" | "feedback";
  lastCorrect: boolean;
};

const ROUND_LENGTH = ROUND_KINDS.length;

const pickIndex = (length: number) => Math.floor(Math.random() * length);

const levelTabs = FOOTBALL_ORDER.map((id) => ({ id, label: FOOTBALL_LEVELS[id].label }));

export function FootballGame({
  player,
  start,
  settings,
  onHome,
}: {
  player: Player | null;
  start: FootballStart;
  settings: Settings;
  onHome: () => void;
}) {
  const [screen, setScreen] = useState<Screen>(start);
  const [round, setRound] = useState<Round | null>(null);
  const [scores, setScores] = useState<ScoreRow<FootballLevel>[]>(() => loadFootballScores());
  const [boardLevel, setBoardLevel] = useState<FootballLevel>("easy");

  const boardRows = useMemo(
    () => scores.filter((row) => row.level === boardLevel).slice(0, 10),
    [scores, boardLevel],
  );

  function begin(level: FootballLevel) {
    const questions = buildRound(level, pickIndex);
    // Load the round's badges up front, so a question or answer never opens on an empty frame.
    for (const question of questions) {
      const url = officialBadgeUrl(question.club.id);
      if (url) new Image().src = url;
    }
    setRound({
      level,
      questions,
      index: 0,
      score: 0,
      right: 0,
      streak: 0,
      gained: 0,
      phase: "ask",
      lastCorrect: false,
    });
    setScreen("play");
  }

  function answer(id: string) {
    if (!round || round.phase !== "ask") return;
    const { club } = round.questions[round.index];
    const correct = id === club.id;
    const scored = streakScore(FOOTBALL_LEVELS[round.level].points, correct, round.streak);
    if (settings.sound) {
      if (correct) playCheer();
      else playRetry();
    }
    speak(feedbackSpeech(correct, club.name), settings.voice);
    setRound({
      ...round,
      phase: "feedback",
      lastCorrect: correct,
      gained: scored.points,
      score: round.score + scored.points,
      right: round.right + (correct ? 1 : 0),
      streak: scored.streak,
    });
  }

  function advance() {
    if (!round || !player) return;
    if (round.index === ROUND_LENGTH - 1) {
      const row: ScoreRow<FootballLevel> = {
        id: crypto.randomUUID(),
        name: player.name,
        animalId: player.animalId,
        level: round.level,
        score: round.score,
        at: new Date().toISOString(),
      };
      const placed = placeScore(
        scores.filter((entry) => entry.level === round.level),
        row,
      );
      const kept = [...scores.filter((entry) => entry.level !== round.level), ...placed];
      setScores(kept);
      saveFootballScores(kept);
      setBoardLevel(round.level);
      setScreen("result");
      return;
    }
    setRound({ ...round, index: round.index + 1, phase: "ask", gained: 0 });
  }

  function hear() {
    if (!round) return;
    const question = round.questions[round.index];
    speak(
      footballSpeech(
        question.kind,
        question.club.name,
        question.choices.map((choice) => choice.name),
      ),
      settings.voice,
    );
  }

  if (screen === "play" && round && player) {
    return (
      <Play
        player={player}
        round={round}
        voiceOn={settings.voice}
        onAnswer={answer}
        onNext={advance}
        onHear={hear}
        onStop={() => setScreen("levels")}
      />
    );
  }
  if (screen === "result" && round && player) {
    return (
      <Result
        player={player}
        round={round}
        onAgain={() => begin(round.level)}
        onNextLevel={begin}
        onBoard={() => setScreen("board")}
        onHome={onHome}
      />
    );
  }
  if (screen === "levels" && player) {
    return <Levels player={player} onBack={onHome} onChoose={begin} />;
  }
  return (
    <Board
      level={boardLevel}
      levels={levelTabs}
      rows={boardRows}
      onLevel={setBoardLevel}
      onHome={onHome}
      onPlay={() => (player ? setScreen("levels") : onHome())}
    />
  );
}

function Levels({
  player,
  onBack,
  onChoose,
}: {
  player: Player;
  onBack: () => void;
  onChoose: (level: FootballLevel) => void;
}) {
  const animal = animalFor(player.animalId);
  return (
    <section className="screen">
      <button type="button" className="back" onClick={onBack}>
        Back
      </button>
      <h1>
        <span aria-hidden="true">{animal.emoji}</span> {player.name}
      </h1>
      <p className="lede">Pick a level. Every level is open.</p>
      <ul className="levels">
        {FOOTBALL_ORDER.map((level) => {
          const info = FOOTBALL_LEVELS[level];
          return (
            <li key={level}>
              <button type="button" className={`level level-${level}`} onClick={() => onChoose(level)}>
                <span className="level-name">{info.label}</span>
                <span>Ages {info.ages}</span>
                <span>{info.pool} clubs</span>
                <span>{info.points} points</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="fine">
        Badges come first, then shirts, and each club is harder than the one before. Three right answers in a row add 5
        points. A miss takes nothing away.
      </p>
    </section>
  );
}

const PROMPTS = {
  badge: () => "Which club has this badge?",
  shirt: () => "Which club wears this shirt?",
  find: (club: Club) => `Which shirt does ${club.name} wear?`,
};

function Play({
  player,
  round,
  voiceOn,
  onAnswer,
  onNext,
  onHear,
  onStop,
}: {
  player: Player;
  round: Round;
  voiceOn: boolean;
  onAnswer: (id: string) => void;
  onNext: () => void;
  onHear: () => void;
  onStop: () => void;
}) {
  const animal = animalFor(player.animalId);
  const question = round.questions[round.index];
  const { club, kind, choices } = question;
  const last = round.index === ROUND_LENGTH - 1;
  return (
    <section className="screen play" data-kind={kind} data-club={club.id} data-rank={club.rank}>
      <header className="play-bar">
        <p>
          <span aria-hidden="true">{animal.emoji}</span> {player.name}
        </p>
        <p>
          Question {round.index + 1} of {ROUND_LENGTH}
        </p>
        <p className="points">{round.score} points</p>
      </header>
      {round.phase === "ask" ? (
        <>
          {kind === "badge" && <ClubBadge className="club-picture" club={club} label="Club badge" />}
          {kind === "shirt" && <KitPicture className="club-picture" kit={club.kit} label="Club shirt" />}
          <h1>{PROMPTS[kind](club)}</h1>
          <button type="button" className="speaker" onClick={onHear} disabled={!voiceOn}>
            <SpeakerIcon />
            Hear it
          </button>
          {kind === "find" ? (
            <ul className={`kit-choices count-${choices.length}`}>
              {choices.map((choice) => (
                <li key={choice.id}>
                  <button
                    type="button"
                    className="kit-choice"
                    data-club={choice.id}
                    aria-label={describeKit(choice.kit)}
                    onClick={() => onAnswer(choice.id)}
                  >
                    <KitPicture kit={choice.kit} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <ul className={`choices count-${choices.length}`}>
              {choices.map((choice, index) => (
                <li key={choice.id}>
                  <button
                    type="button"
                    className={`choice tone-${index}`}
                    data-club={choice.id}
                    onClick={() => onAnswer(choice.id)}
                  >
                    {choice.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <figure className={round.lastCorrect ? "club-reveal cheer" : "club-reveal"}>
            <div className="club-pair">
              <ClubBadge club={club} label={`${club.name} badge`} />
              <KitPicture kit={club.kit} label={`${club.name} shirt: ${describeKit(club.kit)}`} />
            </div>
            <figcaption>
              <p className="club-name">{club.name}</p>
              <p className="club-country">
                <img src={flagUrl(club.country)} alt="" />
                {COUNTRIES[club.country]}
              </p>
            </figcaption>
          </figure>
          <div className={round.lastCorrect ? "feedback ok" : "feedback miss"} role="status">
            <p>{round.lastCorrect ? "Yes!" : "Not this time."}</p>
            {round.lastCorrect && (
              <p className="gained">
                +{round.gained} points{round.streak >= 3 ? `, ${round.streak} in a row` : ""}
              </p>
            )}
            <button type="button" className="primary" onClick={onNext}>
              {last ? "See my score" : "Next question"}
            </button>
          </div>
        </>
      )}
      <button type="button" className="back" onClick={onStop}>
        Stop
      </button>
    </section>
  );
}

function Result({
  player,
  round,
  onAgain,
  onNextLevel,
  onBoard,
  onHome,
}: {
  player: Player;
  round: Round;
  onAgain: () => void;
  onNextLevel: (level: FootballLevel) => void;
  onBoard: () => void;
  onHome: () => void;
}) {
  const starred = round.right >= 8;
  const following = starred ? nextFootballLevel(round.level) : null;
  return (
    <section className="screen">
      <p>
        <span aria-hidden="true">{animalFor(player.animalId).emoji}</span> {player.name},{" "}
        {FOOTBALL_LEVELS[round.level].label}
      </p>
      <h1>{round.score} points</h1>
      <p className="lede">
        {round.right} of {ROUND_LENGTH} right
      </p>
      {starred ? (
        <p className="star">
          <StarIcon />
          Star
        </p>
      ) : (
        <p>Play again to earn a star.</p>
      )}
      {starred && round.level === "hard" && <p>You finished the hardest level.</p>}
      <div className="actions">
        {following && (
          <button type="button" className="primary" onClick={() => onNextLevel(following)}>
            Try {FOOTBALL_LEVELS[following].label} next
          </button>
        )}
        <button type="button" className={following ? "secondary" : "primary"} onClick={onAgain}>
          Play again
        </button>
        <button type="button" className="secondary" onClick={onBoard}>
          Leaderboard
        </button>
        <button type="button" className="back" onClick={onHome}>
          Home
        </button>
      </div>
    </section>
  );
}
