import { useMemo, useState } from "react";
import { Board } from "../Board";
import { placeScore, type ScoreRow } from "../game/leaderboard";
import { streakScore } from "../game/points";
import { SpeakerIcon, StarIcon } from "../icons";
import { playCheer, playPop, playRetry } from "../sound";
import { feedbackSpeech, phonicsSpeech, speak } from "../speech";
import {
  animalFor,
  loadPhonicsScores,
  loadStickers,
  savePhonicsScores,
  saveStickers,
  type Player,
  type Settings,
} from "../storage";
import { nextPhonicsLevel, PHONICS_LEVELS, PHONICS_ORDER } from "./levels";
import { buildRound, EMPTY_BUILD, isBuilt, placeTile, type Build, type Question } from "./round";
import { addStickers, type StickerBook } from "./stickers";
import { WORDS, type PhonicsLevel, type Word } from "./words";

export type PhonicsStart = "levels" | "board";

type Screen = "levels" | "play" | "result" | "board" | "stickers";

type Round = {
  level: PhonicsLevel;
  questions: Question[];
  index: number;
  score: number;
  right: number;
  streak: number;
  gained: number;
  phase: "ask" | "feedback";
  lastCorrect: boolean;
  build: Build;
  won: string[];
  fresh: string[];
};

const ROUND_LENGTH = 10;

const TOTAL_STICKERS = PHONICS_ORDER.reduce((sum, level) => sum + WORDS[level].length, 0);

const pickIndex = (length: number) => Math.floor(Math.random() * length);

const levelTabs = PHONICS_ORDER.map((id) => ({ id, label: PHONICS_LEVELS[id].label }));

export function PhonicsGame({
  player,
  start,
  settings,
  onHome,
}: {
  player: Player | null;
  start: PhonicsStart;
  settings: Settings;
  onHome: () => void;
}) {
  const [screen, setScreen] = useState<Screen>(start);
  const [round, setRound] = useState<Round | null>(null);
  const [scores, setScores] = useState<ScoreRow<PhonicsLevel>[]>(() => loadPhonicsScores());
  const [book, setBook] = useState<StickerBook>(() => loadStickers());
  const [boardLevel, setBoardLevel] = useState<PhonicsLevel>("three");
  const [stickersFrom, setStickersFrom] = useState<Screen>("levels");

  const boardRows = useMemo(
    () => scores.filter((row) => row.level === boardLevel).slice(0, 10),
    [scores, boardLevel],
  );
  const mine = player ? (book[player.id] ?? []) : [];

  function prompt(question: Question) {
    speak(phonicsSpeech(question.kind, question.word.word), settings.voice);
  }

  function begin(level: PhonicsLevel) {
    const questions = buildRound(level, pickIndex);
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
      build: EMPTY_BUILD,
      won: [],
      fresh: [],
    });
    setScreen("play");
    prompt(questions[0]);
  }

  function finish(current: Round, correct: boolean, build: Build) {
    const question = current.questions[current.index];
    const scored = streakScore(PHONICS_LEVELS[current.level].points, correct, current.streak);
    if (settings.sound) {
      if (correct) playCheer();
      else playRetry();
    }
    speak(feedbackSpeech(correct, question.word.word), settings.voice);
    setRound({
      ...current,
      phase: "feedback",
      lastCorrect: correct,
      build,
      gained: scored.points,
      score: current.score + scored.points,
      right: current.right + (correct ? 1 : 0),
      streak: scored.streak,
      won: correct ? [...current.won, question.word.word] : current.won,
    });
  }

  function choose(value: string) {
    if (!round || round.phase !== "ask") return;
    const question = round.questions[round.index];
    if (question.kind === "build") return;
    finish(round, value === question.answer, round.build);
  }

  function tapTile(tile: number) {
    if (!round || round.phase !== "ask") return;
    const question = round.questions[round.index];
    if (question.kind !== "build") return;
    const build = placeTile(round.build, question, tile);
    if (build === round.build) return;
    if (isBuilt(build, question)) {
      finish(round, !build.slipped, build);
      return;
    }
    if (settings.sound) {
      if (build.wrong === null) playPop();
      else playRetry();
    }
    setRound({ ...round, build });
  }

  function advance() {
    if (!round || !player) return;
    if (round.index === ROUND_LENGTH - 1) {
      const row: ScoreRow<PhonicsLevel> = {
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
      savePhonicsScores(kept);
      const collected = addStickers(book, player.id, round.won);
      setBook(collected.book);
      saveStickers(collected.book);
      setRound({ ...round, fresh: collected.fresh });
      setBoardLevel(round.level);
      setScreen("result");
      return;
    }
    const index = round.index + 1;
    setRound({ ...round, index, phase: "ask", build: EMPTY_BUILD, gained: 0 });
    prompt(round.questions[index]);
  }

  function openStickers(from: Screen) {
    setStickersFrom(from);
    setScreen("stickers");
  }

  if (screen === "play" && round && player) {
    return (
      <Play
        player={player}
        round={round}
        voiceOn={settings.voice}
        onChoose={choose}
        onTile={tapTile}
        onNext={advance}
        onHear={() => prompt(round.questions[round.index])}
        onStop={() => setScreen("levels")}
      />
    );
  }
  if (screen === "result" && round && player) {
    return (
      <Result
        player={player}
        round={round}
        collected={mine.length}
        onAgain={() => begin(round.level)}
        onNextLevel={(level) => begin(level)}
        onStickers={() => openStickers("result")}
        onBoard={() => setScreen("board")}
        onHome={onHome}
      />
    );
  }
  if (screen === "stickers" && player) {
    return <Stickers player={player} words={mine} onBack={() => setScreen(stickersFrom)} />;
  }
  if (screen === "levels" && player) {
    return (
      <Levels
        player={player}
        collected={mine.length}
        onBack={onHome}
        onChoose={begin}
        onStickers={() => openStickers("levels")}
      />
    );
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
  collected,
  onBack,
  onChoose,
  onStickers,
}: {
  player: Player;
  collected: number;
  onBack: () => void;
  onChoose: (level: PhonicsLevel) => void;
  onStickers: () => void;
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
        {PHONICS_ORDER.map((level) => {
          const info = PHONICS_LEVELS[level];
          return (
            <li key={level}>
              <button type="button" className={`level level-${level}`} onClick={() => onChoose(level)}>
                <span className="level-name">{info.label}</span>
                <span>Ages {info.ages}</span>
                <span>{info.sounds}</span>
                <span>{info.points} points</span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="secondary sticker-button" onClick={onStickers}>
        <span aria-hidden="true">⭐</span>
        Sticker book
        <span className="count">
          {collected} of {TOTAL_STICKERS}
        </span>
      </button>
      <p className="fine">
        Each round goes first sound, missing sound, build the word, then read it alone. Three right answers in a row
        add 5 points. A miss takes nothing away.
      </p>
    </section>
  );
}

const PROMPTS: Record<Question["kind"], string> = {
  first: "What sound does it start with?",
  gap: "Which sound is missing?",
  build: "Build the word",
  read: "Which picture is this word?",
};

function Play({
  player,
  round,
  voiceOn,
  onChoose,
  onTile,
  onNext,
  onHear,
  onStop,
}: {
  player: Player;
  round: Round;
  voiceOn: boolean;
  onChoose: (value: string) => void;
  onTile: (tile: number) => void;
  onNext: () => void;
  onHear: () => void;
  onStop: () => void;
}) {
  const animal = animalFor(player.animalId);
  const question = round.questions[round.index];
  const { word } = question;
  const last = round.index === ROUND_LENGTH - 1;
  const answer = question.kind === "build" ? word.parts.join(" ") : question.answer;
  return (
    <section className="screen play" data-kind={question.kind} data-answer={answer} data-word={word.word}>
      <header className="play-bar">
        <p>
          <span aria-hidden="true">{animal.emoji}</span> {player.name}
        </p>
        <p>
          Word {round.index + 1} of {ROUND_LENGTH}
        </p>
        <p className="points">{round.score} points</p>
      </header>
      {round.phase === "ask" ? (
        <>
          <Prompt question={question} build={round.build} />
          <h1>{PROMPTS[question.kind]}</h1>
          <button type="button" className="speaker" onClick={onHear} disabled={!voiceOn}>
            <SpeakerIcon />
            Hear it
          </button>
          <Answers question={question} build={round.build} onChoose={onChoose} onTile={onTile} />
        </>
      ) : (
        <>
          <p className={round.lastCorrect ? "picture cheer" : "picture"} role="img" aria-label={`Picture of ${word.word}`}>
            {word.picture}
          </p>
          <ol className="sounds" aria-label={word.word}>
            {word.parts.map((part, index) => (
              <li key={index} className="sound placed">
                {part}
              </li>
            ))}
          </ol>
          <div className={round.lastCorrect ? "feedback ok" : "feedback miss"} role="status">
            <p>{feedbackLine(round, question)}</p>
            {round.lastCorrect && (
              <p className="gained">
                +{round.gained} points{round.streak >= 3 ? `, ${round.streak} in a row` : ""}
              </p>
            )}
            <button type="button" className="primary" onClick={onNext}>
              {last ? "See my score" : "Next word"}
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

function feedbackLine(round: Round, question: Question): string {
  if (round.lastCorrect) return `Yes! ${question.word.word}.`;
  if (question.kind === "build") return `You built ${question.word.word}. No points after a wrong tile.`;
  return `Not this time. It is ${question.word.word}.`;
}

function Prompt({ question, build }: { question: Question; build: Build }) {
  const { word } = question;
  if (question.kind === "read") {
    return (
      <p className="read-word" lang="en">
        {word.word}
      </p>
    );
  }
  return (
    <>
      <p className="picture" role="img" aria-label={`Picture of ${word.word}`}>
        {word.picture}
      </p>
      {question.kind === "gap" && (
        <ol className="sounds" aria-label="Word with a missing sound">
          {word.parts.map((part, index) => (
            <li key={index} className={index === question.gap ? "sound gap" : "sound"}>
              {index === question.gap ? <span className="visually-hidden">missing</span> : part}
            </li>
          ))}
        </ol>
      )}
      {question.kind === "build" && (
        <ol className="sounds" aria-label="Your word">
          {word.parts.map((part, index) => (
            <li key={index} className={index < build.placed.length ? "sound placed" : "sound gap"}>
              {index < build.placed.length ? part : <span className="visually-hidden">empty</span>}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function Answers({
  question,
  build,
  onChoose,
  onTile,
}: {
  question: Question;
  build: Build;
  onChoose: (value: string) => void;
  onTile: (tile: number) => void;
}) {
  if (question.kind === "build") {
    return (
      <ul className="tiles">
        {question.tiles.map((tile, index) => (
          <li key={index}>
            {build.placed.includes(index) ? (
              <span className="tile-spot" aria-hidden="true" />
            ) : (
              <button
                type="button"
                className={build.wrong === index ? "tile wrong" : "tile"}
                data-tile={tile}
                onClick={() => onTile(index)}
              >
                {tile}
              </button>
            )}
          </li>
        ))}
      </ul>
    );
  }
  if (question.kind === "read") {
    return (
      <ul className={`picture-choices count-${question.choices.length}`}>
        {question.choices.map((choice: Word) => (
          <li key={choice.word}>
            <button
              type="button"
              className="picture-choice"
              data-choice={choice.word}
              aria-label={choice.word}
              onClick={() => onChoose(choice.word)}
            >
              {choice.picture}
            </button>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="sound-choices">
      {question.choices.map((choice, index) => (
        <li key={choice}>
          <button
            type="button"
            className={`sound-choice tone-${index}`}
            data-choice={choice}
            onClick={() => onChoose(choice)}
          >
            {choice}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Result({
  player,
  round,
  collected,
  onAgain,
  onNextLevel,
  onStickers,
  onBoard,
  onHome,
}: {
  player: Player;
  round: Round;
  collected: number;
  onAgain: () => void;
  onNextLevel: (level: PhonicsLevel) => void;
  onStickers: () => void;
  onBoard: () => void;
  onHome: () => void;
}) {
  const starred = round.right >= 8;
  const following = starred ? nextPhonicsLevel(round.level) : null;
  const pictures = new Map(WORDS[round.level].map((entry) => [entry.word, entry.picture]));
  return (
    <section className="screen">
      <p>
        <span aria-hidden="true">{animalFor(player.animalId).emoji}</span> {player.name}, {PHONICS_LEVELS[round.level].label}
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
      {starred && round.level === "five" && <p>You finished the longest words.</p>}
      {round.fresh.length > 0 && (
        <>
          <h2>{round.fresh.length === 1 ? "1 new sticker" : `${round.fresh.length} new stickers`}</h2>
          <ul className="stickers">
            {round.fresh.map((word) => (
              <li key={word} className="sticker">
                <span className="sticker-picture" aria-hidden="true">
                  {pictures.get(word)}
                </span>
                <span>{word}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="actions">
        {following && (
          <button type="button" className="primary" onClick={() => onNextLevel(following)}>
            Try {PHONICS_LEVELS[following].label} next
          </button>
        )}
        <button type="button" className={following ? "secondary" : "primary"} onClick={onAgain}>
          Play again
        </button>
        <button type="button" className="secondary sticker-button" onClick={onStickers}>
          <span aria-hidden="true">⭐</span>
          Sticker book
          <span className="count">
            {collected} of {TOTAL_STICKERS}
          </span>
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

function Stickers({ player, words, onBack }: { player: Player; words: string[]; onBack: () => void }) {
  const have = new Set(words);
  return (
    <section className="screen">
      <button type="button" className="back" onClick={onBack}>
        Back
      </button>
      <h1>Sticker book</h1>
      <p className="lede">
        {player.name} has {words.length} of {TOTAL_STICKERS} stickers. Each word you get right is a sticker.
      </p>
      {PHONICS_ORDER.map((level) => {
        const list = WORDS[level];
        const found = list.filter((entry) => have.has(entry.word)).length;
        return (
          <div key={level} className="sticker-level">
            <h2>
              {PHONICS_LEVELS[level].label}
              <span className="count">
                {found} of {list.length}
              </span>
            </h2>
            {found > 0 && (
              <ul className="stickers">
                {list
                  .filter((entry) => have.has(entry.word))
                  .map((entry) => (
                    <li key={entry.word} className="sticker">
                      <span className="sticker-picture" aria-hidden="true">
                        {entry.picture}
                      </span>
                      <span>{entry.word}</span>
                    </li>
                  ))}
              </ul>
            )}
            {found < list.length && (
              <ul className="sticker-gaps" aria-label={`${list.length - found} to find`}>
                {Array.from({ length: list.length - found }, (_, index) => (
                  <li key={index} />
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}
