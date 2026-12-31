import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { Country } from "./data/countries";
import { flagUrl } from "./data/flags";
import { FootballGame } from "./football/FootballGame";
import { CLUBS } from "./football/clubs";
import { KitPicture } from "./football/Pictures";
import { LEVELS, LEVEL_ORDER, nextLevel, poolFor, type Level } from "./data/pools";
import { buildChoices } from "./game/choices";
import { Board } from "./Board";
import { placeScore, type ScoreRow } from "./game/leaderboard";
import { scoreAnswer } from "./game/points";
import { bandOf, nextBand, pickFlag } from "./game/round";
import { HoldButton } from "./HoldButton";
import { SpeakerIcon, StarIcon } from "./icons";
import { setMusicOn } from "./music/player";
import { PhonicsGame } from "./phonics/PhonicsGame";
import { dropStickers } from "./phonics/stickers";
import { playCheer, playRetry } from "./sound";
import { feedbackSpeech, questionSpeech, speak } from "./speech";
import {
  addPlayer,
  animalFor,
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  clearSavedGame,
  loadPlayers,
  loadScores,
  loadSettings,
  loadStickers,
  savePlayers,
  saveScores,
  saveSettings,
  saveStickers,
  type Player,
  type Settings,
} from "./storage";

type Screen = "home" | "levels" | "play" | "result" | "board" | "phonics" | "football";

type Tab = "flags" | "phonics" | "football";

type Round = {
  level: Level;
  pool: Country[];
  used: string[];
  band: number;
  flag: Country;
  choices: Country[];
  index: number;
  score: number;
  right: number;
  streak: number;
  phase: "ask" | "feedback";
  lastCorrect: boolean;
};

const pickIndex = (length: number) => Math.floor(Math.random() * length);

function freshQuestion(pool: Country[], used: ReadonlySet<string>, band: number, level: Level) {
  const flag = pickFlag(pool, used, band, pickIndex);
  return {
    flag,
    choices: buildChoices(flag, level, pool, pickIndex),
    band: bandOf(pool.findIndex((country) => country.code === flag.code), pool.length),
  };
}

function startRound(level: Level): Round {
  const pool = poolFor(level);
  const first = freshQuestion(pool, new Set(), 0, level);
  return {
    level,
    pool,
    used: [first.flag.code],
    band: first.band,
    flag: first.flag,
    choices: first.choices,
    index: 0,
    score: 0,
    right: 0,
    streak: 0,
    phase: "ask",
    lastCorrect: false,
  };
}

export function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [tab, setTab] = useState<Tab>("flags");
  const [gameStart, setGameStart] = useState<"levels" | "board">("levels");
  const [players, setPlayers] = useState<Player[]>(() => loadPlayers());
  const [scores, setScores] = useState<ScoreRow[]>(() => loadScores());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [draft, setDraft] = useState("");
  const [formError, setFormError] = useState("");
  const [player, setPlayer] = useState<Player | null>(null);
  const [round, setRound] = useState<Round | null>(null);
  const [boardLevel, setBoardLevel] = useState<Level>("easy");

  useEffect(() => setMusicOn(settings.music), [settings.music]);

  const boardRows = useMemo(
    () => scores.filter((row) => row.level === boardLevel).slice(0, 10),
    [scores, boardLevel],
  );

  function updateSettings(next: Settings) {
    if (!next.voice) window.speechSynthesis?.cancel();
    setSettings(next);
    saveSettings(next);
  }

  function submitPlayer(event: FormEvent) {
    event.preventDefault();
    const result = addPlayer(players, draft);
    if (result.error) {
      setFormError(result.error);
      return;
    }
    setPlayers(result.players);
    savePlayers(result.players);
    setDraft("");
    setFormError("");
  }

  function removePlayer(id: string) {
    const next = players.filter((entry) => entry.id !== id);
    setPlayers(next);
    savePlayers(next);
    saveStickers(dropStickers(loadStickers(), id));
    if (player?.id === id) setPlayer(null);
  }

  function resetAll() {
    clearSavedGame();
    setPlayers([]);
    setScores([]);
    setPlayer(null);
    setRound(null);
    setScreen("home");
  }

  function openLevels(nextPlayer: Player) {
    setPlayer(nextPlayer);
    if (tab === "flags") setScreen("levels");
    else {
      setGameStart("levels");
      setScreen(tab);
    }
  }

  function openBoard() {
    if (tab === "flags") setScreen("board");
    else {
      setGameStart("board");
      setScreen(tab);
    }
  }

  function switchTab(next: Tab) {
    window.speechSynthesis?.cancel();
    setTab(next);
  }

  function begin(level: Level) {
    setRound(startRound(level));
    setScreen("play");
  }

  function answer(code: string) {
    if (!round || round.phase !== "ask") return;
    const correct = code === round.flag.code;
    const scored = scoreAnswer(round.level, correct, round.streak);
    if (settings.sound) {
      if (correct) playCheer();
      else playRetry();
    }
    speak(feedbackSpeech(correct, round.flag.name), settings.voice);
    setRound({
      ...round,
      phase: "feedback",
      lastCorrect: correct,
      score: round.score + scored.points,
      right: round.right + (correct ? 1 : 0),
      streak: scored.streak,
    });
  }

  function advance() {
    if (!round || !player) return;
    if (round.index === 9) {
      const row: ScoreRow = {
        id: crypto.randomUUID(),
        name: player.name,
        animalId: player.animalId,
        level: round.level,
        score: round.score,
        at: new Date().toISOString(),
      };
      const nextScores = placeScore(
        scores.filter((entry) => entry.level === round.level),
        row,
      );
      const kept = [...scores.filter((entry) => entry.level !== round.level), ...nextScores];
      setScores(kept);
      saveScores(kept);
      setBoardLevel(round.level);
      setScreen("result");
      return;
    }
    const band = nextBand(round.band, round.lastCorrect);
    const used = new Set(round.used);
    const next = freshQuestion(round.pool, used, band, round.level);
    setRound({
      ...round,
      used: [...round.used, next.flag.code],
      band: next.band,
      flag: next.flag,
      choices: next.choices,
      index: round.index + 1,
      phase: "ask",
    });
  }

  function hear() {
    if (!round) return;
    speak(questionSpeech(round.choices.map((choice) => choice.name)), settings.voice);
  }

  return (
    <main>
      {screen === "home" && (
        <Home
          tab={tab}
          onTab={switchTab}
          players={players}
          draft={draft}
          formError={formError}
          settings={settings}
          onDraft={setDraft}
          onSubmit={submitPlayer}
          onPlay={openLevels}
          onDelete={removePlayer}
          onReset={resetAll}
          onSettings={updateSettings}
          onBoard={openBoard}
        />
      )}
      {screen === "phonics" && (
        <PhonicsGame
          player={player}
          start={gameStart}
          settings={settings}
          onHome={() => setScreen("home")}
        />
      )}
      {screen === "football" && (
        <FootballGame
          player={player}
          start={gameStart}
          settings={settings}
          onHome={() => setScreen("home")}
        />
      )}
      {screen === "levels" && player && (
        <Levels player={player} onBack={() => setScreen("home")} onChoose={begin} />
      )}
      {screen === "play" && round && player && (
        <Question
          player={player}
          round={round}
          voiceOn={settings.voice}
          onAnswer={answer}
          onNext={advance}
          onHear={hear}
          onStop={() => setScreen("levels")}
        />
      )}
      {screen === "result" && round && player && (
        <Result
          player={player}
          round={round}
          onAgain={() => begin(round.level)}
          onNextLevel={() => {
            const following = nextLevel(round.level);
            if (following) begin(following);
          }}
          onBoard={() => setScreen("board")}
          onHome={() => setScreen("home")}
        />
      )}
      {screen === "board" && (
        <Board
          level={boardLevel}
          levels={LEVEL_ORDER.map((id) => ({ id, label: LEVELS[id].label }))}
          rows={boardRows}
          onLevel={setBoardLevel}
          onHome={() => setScreen("home")}
          onPlay={() => (player ? setScreen("levels") : setScreen("home"))}
        />
      )}
    </main>
  );
}

function Home({
  tab,
  onTab,
  players,
  draft,
  formError,
  settings,
  onDraft,
  onSubmit,
  onPlay,
  onDelete,
  onReset,
  onSettings,
  onBoard,
}: {
  tab: Tab;
  onTab: (tab: Tab) => void;
  players: Player[];
  draft: string;
  formError: string;
  settings: Settings;
  onDraft: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  onPlay: (player: Player) => void;
  onDelete: (id: string) => void;
  onReset: () => void;
  onSettings: (settings: Settings) => void;
  onBoard: () => void;
}) {
  return (
    <section className="screen">
      <GameTabs tab={tab} onTab={onTab} />
      <div role="tabpanel" id="game-panel" aria-labelledby={`tab-${tab}`}>
        {tab === "flags" && (
          <>
            <h1 className="visually-hidden">Flags quiz</h1>
            <p className="lede">Guess the country. Ten flags, no timer.</p>
            <ul className="bunting" aria-hidden="true">
              {["JP", "BR", "CA"].map((code) => (
                <li key={code}>
                  <img src={flagUrl(code)} alt="" />
                </li>
              ))}
            </ul>
          </>
        )}
        {tab === "football" && (
          <>
            <h1 className="visually-hidden">Football quiz</h1>
            <p className="lede">Name the club from its badge or shirt. Ten questions, no timer.</p>
            <ul className="bunting picture-bunting" aria-hidden="true">
              {BUNTING_KITS.map((club) => (
                <li key={club.id}>
                  <KitPicture kit={club.kit} />
                </li>
              ))}
            </ul>
          </>
        )}
        {tab === "phonics" && (
          <>
            <h1 className="visually-hidden">Phonics</h1>
            <p className="lede">Hear a word, find its sounds and build it. Ten words, no timer.</p>
            <ul className="bunting picture-bunting" aria-hidden="true">
              {["🐱", "🐸", "🐍"].map((picture) => (
                <li key={picture}>{picture}</li>
              ))}
            </ul>
          </>
        )}
        <h2>Who is playing?</h2>
        {players.length === 0 && <p>Add a name to start.</p>}
        <ul className="players">
          {players.map((entry) => {
            const animal = animalFor(entry.animalId);
            return (
              <li key={entry.id}>
                <button type="button" className="player" onClick={() => onPlay(entry)}>
                  <span className="avatar" aria-hidden="true">
                    {animal.emoji}
                  </span>
                  <span>
                    {animal.label} {entry.name}
                  </span>
                </button>
                <HoldButton label={`Hold to delete ${entry.name}`} onConfirm={() => onDelete(entry.id)} />
              </li>
            );
          })}
        </ul>
        <form onSubmit={onSubmit} className="add-player">
          <label htmlFor="player-name">Player name</label>
          <div className="add-row">
            <input
              id="player-name"
              value={draft}
              maxLength={MAX_NAME_LENGTH}
              autoComplete="off"
              onChange={(event) => onDraft(event.target.value)}
            />
            <button type="submit" className="primary" disabled={!draft.trim() || players.length >= MAX_PLAYERS}>
              Add
            </button>
          </div>
          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}
          {players.length >= MAX_PLAYERS && <p>{MAX_PLAYERS} players already. Hold to delete one.</p>}
        </form>
        <div className="toggles">
          <button
            type="button"
            aria-pressed={settings.sound}
            onClick={() => onSettings({ ...settings, sound: !settings.sound })}
          >
            Sound {settings.sound ? "on" : "off"}
          </button>
          <button
            type="button"
            aria-pressed={settings.voice}
            onClick={() => onSettings({ ...settings, voice: !settings.voice })}
          >
            Voice {settings.voice ? "on" : "off"}
          </button>
          <button
            type="button"
            aria-pressed={settings.music}
            onClick={() => onSettings({ ...settings, music: !settings.music })}
          >
            Music {settings.music ? "on" : "off"}
          </button>
        </div>
        <div className="actions">
          <button type="button" className="secondary" onClick={onBoard}>
            Leaderboard
          </button>
          <HoldButton label="Hold to reset all players and scores" onConfirm={onReset} />
        </div>
        <p className="fine">Names, scores and stickers stay in this browser. No ads.</p>
      </div>
    </section>
  );
}

const TABS: { id: Tab; label: string; picture: string }[] = [
  { id: "flags", label: "Flags", picture: "🌍" },
  { id: "phonics", label: "Phonics", picture: "🔤" },
  { id: "football", label: "Football", picture: "⚽" },
];

const BUNTING_KITS = ["arsenal", "celtic", "barcelona"].map((id) => {
  const club = CLUBS.find((entry) => entry.id === id);
  if (!club) throw new Error(`Missing club ${id}`);
  return club;
});

function GameTabs({ tab, onTab }: { tab: Tab; onTab: (tab: Tab) => void }) {
  return (
    <div className="game-tabs" role="tablist" aria-label="Game">
      {TABS.map((entry) => (
        <button
          key={entry.id}
          id={`tab-${entry.id}`}
          type="button"
          role="tab"
          aria-selected={entry.id === tab}
          aria-controls="game-panel"
          onClick={() => onTab(entry.id)}
        >
          <span aria-hidden="true">{entry.picture}</span>
          {entry.label}
        </button>
      ))}
    </div>
  );
}

function Levels({
  player,
  onBack,
  onChoose,
}: {
  player: Player;
  onBack: () => void;
  onChoose: (level: Level) => void;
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
        {LEVEL_ORDER.map((level) => {
          const info = LEVELS[level];
          return (
            <li key={level}>
              <button type="button" className={`level level-${level}`} onClick={() => onChoose(level)}>
                <span className="level-name">{info.label}</span>
                <span>Ages {info.ages}</span>
                <span>{info.pool} flags</span>
                <span>{info.points} points</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="fine">Three right answers in a row add 5 points. A miss takes nothing away.</p>
    </section>
  );
}

function Question({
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
  onAnswer: (code: string) => void;
  onNext: () => void;
  onHear: () => void;
  onStop: () => void;
}) {
  const animal = animalFor(player.animalId);
  const last = round.index === 9;
  return (
    <section
      className="screen play"
      data-flag-code={round.flag.code}
      data-rank={round.flag.rank}
      data-band={round.band}
    >
      <header className="play-bar">
        <p>
          <span aria-hidden="true">{animal.emoji}</span> {player.name}
        </p>
        <p>
          Flag {round.index + 1} of 10
        </p>
        <p className="points">{round.score} points</p>
      </header>
      <img className="flag" src={flagUrl(round.flag.code)} alt="Country flag" />
      {round.phase === "feedback" && <p className="reveal">{round.flag.name}</p>}
      {round.phase === "ask" && (
        <>
          <h1>Which country is this?</h1>
          <button type="button" className="speaker" onClick={onHear} disabled={!voiceOn}>
            <SpeakerIcon />
            Hear it
          </button>
        </>
      )}
      {round.phase === "ask" ? (
        <ul className={`choices count-${round.choices.length}`}>
          {round.choices.map((choice, index) => (
            <li key={choice.code}>
              <button type="button" className={`choice tone-${index}`} data-code={choice.code} onClick={() => onAnswer(choice.code)}>
                {choice.name}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className={round.lastCorrect ? "feedback ok" : "feedback miss"} role="status">
          <p>{round.lastCorrect ? `Yes! ${round.flag.name}.` : "Not this time."}</p>
          {!round.lastCorrect && <p className="answer-name">It is {round.flag.name}.</p>}
          <button type="button" className="primary" onClick={onNext}>
            {last ? "See my score" : "Next flag"}
          </button>
        </div>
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
  onNextLevel: () => void;
  onBoard: () => void;
  onHome: () => void;
}) {
  const starred = round.right >= 8;
  const following = nextLevel(round.level);
  return (
    <section className="screen">
      <p className="eyebrow">{animalFor(player.animalId).label} {player.name}</p>
      <h1>{round.score} points</h1>
      <p className="lede">
        {round.right} of 10 right
      </p>
      {starred ? (
        <p className="star">
          <StarIcon />
          Star
        </p>
      ) : (
        <p>Play again to earn a star.</p>
      )}
      {starred && !following && <p>You finished the hardest level.</p>}
      <div className="actions">
        {starred && following && (
          <button type="button" className="primary" onClick={onNextLevel}>
            Try {LEVELS[following].label} next
          </button>
        )}
        <button type="button" className="primary" onClick={onAgain}>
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
