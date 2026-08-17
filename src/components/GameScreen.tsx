import { useEffect, useMemo, useRef, useState } from "react";
import {
  LEVELS,
  DODGE_MSGS,
  FINAL_DODGE_MSGS,
  COMIC_WORDS,
  assignLevels,
  customLevels,
  type QuestionDef,
} from "../data/questions";
import { sfx } from "../lib/sound";
import LevelIntro from "./LevelIntro";
import ParticleLayer, { type Burst } from "./ParticleLayer";

export interface Answer {
  q: number;
  answer: "oui" | "non";
  ms: number;
}

export interface LevelInfo {
  index: number;
  total: number;
}

interface Props {
  questions: QuestionDef[];
  custom: boolean;
  partner: string; // name shown inside questions (the one who sent the game)
  answerer: string;
  onLevel: (level: LevelInfo) => void;
  onFinish: (answers: Answer[], dodges: number) => void;
  onRestart: () => void;
}

interface DodgePos {
  x: number;
  y: number;
  rot: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function randPos(prev?: DodgePos | null): DodgePos {
  for (let i = 0; i < 8; i++) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const pos = { x: rand(14, Math.max(60, w - 190)), y: rand(96, Math.max(140, h - 170)), rot: rand(-24, 24) };
    if (!prev || Math.hypot(pos.x - prev.x, pos.y - prev.y) > 130) return pos;
  }
  return { x: rand(14, 200), y: rand(120, 300), rot: rand(-24, 24) };
}

export default function GameScreen({ questions, custom, partner, answerer, onLevel, onFinish, onRestart }: Props) {
  const total = questions.length;
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [cardPhase, setCardPhase] = useState<"in" | "out">("in");
  const [introVisible, setIntroVisible] = useState(true);
  const [dodge, setDodge] = useState<DodgePos | null>(null);
  const [taunt, setTaunt] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [toast, setToast] = useState<{ id: number; text: string; kind: "oui" | "non" } | null>(null);
  const [comic, setComic] = useState<{ id: number; text: string } | null>(null);
  const [love, setLove] = useState(50);
  const [shake, setShake] = useState(false);
  const [finale, setFinale] = useState(false);

  const busy = useRef(false);
  const qStart = useRef(Date.now());
  const idRef = useRef(0);
  const dodgesRef = useRef(0);
  const timeouts = useRef<number[]>([]);

  // ——— Level mapping (classic: 5 fixed, custom: spread across 1–5) ———
  const { levelOf, numLevels } = useMemo(() => assignLevels(total), [total]);
  const levels = useMemo(() => (custom ? customLevels(numLevels) : LEVELS), [custom, numLevels]);

  const q = questions[qIndex];
  const levelIdx = custom ? levelOf[qIndex] : q.level;
  const level = levels[Math.min(levelIdx, levels.length - 1)];
  const isFinal = qIndex === total - 1;
  const isFinalLevel = levelIdx >= numLevels - 1;
  const ouiCount = answers.filter((a) => a.answer === "oui").length;

  const later = (fn: () => void, ms: number) => {
    timeouts.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => () => timeouts.current.forEach(clearTimeout), []);

  // ——— Level intro ———
  const introDone = useRef(false);
  const finishIntro = () => {
    if (introDone.current) return;
    introDone.current = true;
    setIntroVisible(false);
    qStart.current = Date.now();
    if (isFinalLevel) sfx.dramatic();
    else sfx.levelUp();
  };

  useEffect(() => {
    introDone.current = false;
    setIntroVisible(true);
    onLevel({ index: levelIdx, total: numLevels });
    const dur = isFinalLevel ? 2600 : 1800;
    const t = window.setTimeout(finishIntro, dur);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelIdx]);

  // ——— Visual helpers ———
  const addBurst = (x: number, y: number, emojis: string[], count = 14, power: 1 | 2 = 1) => {
    const b: Burst = { id: ++idRef.current, x, y, emojis, count, power };
    setBursts((prev) => [...prev.slice(-5), b]);
    later(() => setBursts((prev) => prev.filter((p) => p.id !== b.id)), 1400);
  };

  const showToast = (text: string, kind: "oui" | "non") => {
    const id = ++idRef.current;
    setToast({ id, text, kind });
    later(() => setToast((t) => (t && t.id === id ? null : t)), 1500);
  };

  const showComic = (text: string) => {
    const id = ++idRef.current;
    setComic({ id, text });
    later(() => setComic((c) => (c && c.id === id ? null : c)), 950);
  };

  const doShake = () => {
    setShake(true);
    later(() => setShake(false), 550);
  };

  // ——— End of question ———
  const advance = (answer: Answer, nextAnswers: Answer[]) => {
    busy.current = true;
    setAnswers(nextAnswers);
    setCardPhase("out");

    if (qIndex >= total - 1) {
      // Last question: grand finale (the No is uncatchable, so it's always a Yes)
      later(() => {
        setFinale(true);
        sfx.finish();
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        addBurst(cx, cy, ["❤️", "💖", "💘", "💝", "🎉", "✨", "💍"], 34, 2);
        addBurst(cx - 120, cy + 60, ["❤️", "✨", "💞"], 16, 2);
        addBurst(cx + 120, cy - 40, ["💖", "🎉", "💘"], 16, 2);
        later(() => onFinish(nextAnswers, dodgesRef.current), 2500);
      }, 420);
      return;
    }

    later(() => {
      setDodge(null);
      setTaunt(null);
      setAttempts(0);
      setToast(null);
      setQIndex((i) => i + 1);
      setCardPhase("in");
      busy.current = false;
    }, 1250);
  };

  // ——— YES click ———
  const handleOui = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (introVisible || busy.current || finale) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    addBurst(cx, cy, q.burst, isFinal ? 22 : 14);
    const newOui = ouiCount + 1;
    if (newOui % 3 === 0) sfx.tada();
    else sfx.pop();

    showToast(pick(q.ouiMsgs), "oui");
    setLove((v) => Math.min(100, v + 12));
    if (levelIdx >= numLevels - 2) doShake(); // the higher we climb, the harder it shakes

    advance({ q: qIndex, answer: "oui", ms: Date.now() - qStart.current }, [
      ...answers,
      { q: qIndex, answer: "oui", ms: Date.now() - qStart.current },
    ]);
  };

  // ——— NO click ———
  const handleNon = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (introVisible || busy.current || finale) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const catchChance = 0.28 + 0.22 * (nextAttempts - 2);
    const mustDodge =
      isFinal || nextAttempts <= 1 || (nextAttempts < 5 && Math.random() > catchChance);

    if (mustDodge) {
      sfx.boing();
      const prev = dodge;
      const pos = randPos(prev);
      setDodge(pos);
      setTaunt(isFinal ? pick(FINAL_DODGE_MSGS) : pick(DODGE_MSGS));
      dodgesRef.current += 1;
      return;
    }

    // Caught!
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    sfx.catch();
    doShake();
    showComic(pick(COMIC_WORDS));
    addBurst(cx, cy, ["💔", "😈", "💨", "🌧️"], 12);
    showToast(pick(q.nonMsgs), "non");
    setLove((v) => Math.max(4, v - 9));
    setDodge(null);
    setTaunt(null);

    advance({ q: qIndex, answer: "non", ms: Date.now() - qStart.current }, [
      ...answers,
      { q: qIndex, answer: "non", ms: Date.now() - qStart.current },
    ]);
  };

  // ——— Dynamic button styles ———
  const ouiScale = 1 + Math.min(ouiCount, 12) * 0.07;
  const nonScale = Math.max(0.55, 1 - ouiCount * 0.05);
  const ouiTier = ouiCount >= 9 ? "candy-bg glow-2" : ouiCount >= 6 ? "glow-2" : ouiCount >= 3 ? "glow-1" : "";

  const nonBtn = (
    <button
      type="button"
      onClick={handleNon}
      className={`btn-3d btn-non font-display rounded-full px-8 py-3.5 text-xl sm:text-2xl ${attempts >= 3 ? "tremble" : ""}`}
      style={{ transform: `scale(${nonScale})` }}
    >
      No 😈{attempts >= 3 ? " 💦" : ""}
    </button>
  );

  return (
    <div className={`relative z-10 flex min-h-[100dvh] flex-col select-none ${shake ? "anim-shake" : ""}`}>
      {/* Final-level vignette */}
      {isFinalLevel && !introVisible && (
        <div className="pointer-events-none fixed inset-0 z-20 shadow-[inset_0_0_130px_rgba(255,45,20,0.4)]" />
      )}

      {/* ——— Header / progress ——— */}
      <header className="relative z-30 mx-auto w-full max-w-2xl px-4 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="font-display rounded-full px-4 py-1.5 text-sm text-[#26051a] shadow-[3px_3px_0_rgba(0,0,0,0.35)]"
            style={{ backgroundColor: level.color }}
          >
            {level.emoji} LEVEL {levelIdx + 1} — {level.name.toUpperCase()}
          </span>
          <span className="font-display text-sm tracking-wider text-[#ff7eb6]">
            QUESTION {qIndex + 1}/{total}
          </span>
        </div>

        {/* Progress hearts */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1 text-sm" aria-label="Progress">
          {questions.map((_, i) => {
            const done = i < answers.length;
            return (
              <span
                key={i}
                className={`transition-all duration-300 ${
                  done
                    ? answers[i].answer === "oui"
                      ? "scale-100"
                      : "scale-90 opacity-70 grayscale"
                    : i === qIndex
                      ? "scale-125 animate-bounce"
                      : "scale-75 opacity-30 grayscale"
                }`}
              >
                {done && answers[i].answer === "non" ? "💔" : "❤️"}
              </span>
            );
          })}
        </div>

        {/* Love meter */}
        <div className="mt-3 flex items-center gap-2">
          <span className={`text-lg ${love >= 60 ? "anim-heart-pop" : ""}`} key={love}>
            ❤️
          </span>
          <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-[#26051a]/60 bg-[#26051a]/50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ff2e63] via-[#ff7eb6] to-[#ffd23f] transition-all duration-700 ease-out"
              style={{ width: `${love}%` }}
            />
          </div>
          <span className="font-display w-10 text-right text-sm text-[#ffd23f]">{love}%</span>
        </div>
        {dodgesRef.current > 0 && (
          <p className="font-display mt-1 text-right text-xs text-[#ff8a5c]/80">
            💨 No-button escapes: {dodgesRef.current}
          </p>
        )}
      </header>

      {/* ——— Question card ——— */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-6 pt-6">
        <p className="font-display mb-3 text-sm tracking-[0.2em] text-[#ff7eb6]">
          🎤 {answerer}, your turn to answer…
        </p>

        <div
          key={qIndex}
          className={`sticker w-full max-w-xl rounded-[26px] px-6 py-8 text-center sm:px-10 ${
            cardPhase === "out" ? "anim-card-out" : "anim-pop"
          }`}
          style={{ borderTop: `10px solid ${level.color}` }}
        >
          <h2 className="font-display text-[26px] leading-tight text-[#26051a] sm:text-4xl">
            {q.text.replace(/\{partner\}/g, partner)}
          </h2>
          <p className="mt-3 text-sm font-bold italic text-[#8a5a74] sm:text-base">{q.hint}</p>
        </div>

        {/* ——— Buttons ——— */}
        <div
          className="relative z-30 mt-8 flex w-full items-center justify-center gap-6 sm:gap-10"
          style={{ minHeight: `${120 + Math.min(ouiCount, 12) * 11}px` }}
        >
          <button
            type="button"
            onClick={handleOui}
            className={`btn-3d btn-oui font-display relative rounded-full px-9 py-4 text-2xl sm:text-3xl ${ouiTier}`}
            style={{ transform: `scale(${ouiScale})` }}
          >
            {ouiCount >= 9 && (
              <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-2xl" aria-hidden="true">
                👑
              </span>
            )}
            Yes ❤️
            {ouiCount > 0 && (
              <span className="font-display absolute -right-2 -top-2 rounded-full border-2 border-[#26051a] bg-[#ffd23f] px-1.5 text-xs text-[#26051a]">
                ×{ouiCount}
              </span>
            )}
          </button>

          {!dodge && nonBtn}
        </div>

        {isFinal && attempts >= 2 && !dodge && (
          <p className="font-display animate-pulse text-sm text-[#ff5d5d]">
            😇 The No button has mysteriously vanished…
          </p>
        )}
        {isFinal && attempts >= 2 && dodge && (
          <p className="font-display mt-2 text-sm text-[#ff5d5d]">
            It's not coming back. Destiny has spoken. 💍
          </p>
        )}

        <button
          type="button"
          onClick={onRestart}
          className="font-display mt-6 text-xs tracking-wider text-[#ff7eb6]/60 underline-offset-4 transition hover:text-[#ff7eb6] hover:underline"
        >
          ↺ START OVER
        </button>
      </main>

      {/* ——— Fleeing No button ——— */}
      {dodge && (
        <div
          className="fixed z-40"
          style={{
            left: dodge.x,
            top: dodge.y,
            transform: `rotate(${dodge.rot}deg)`,
            transition: "left 0.35s cubic-bezier(0.34,1.56,0.64,1), top 0.35s cubic-bezier(0.34,1.56,0.64,1), transform 0.35s",
          }}
        >
          {taunt && (
            <div
              key={dodgesRef.current}
              className="anim-pop font-display absolute -top-12 left-1/2 w-max -translate-x-1/2 rounded-xl border-2 border-[#26051a] bg-white px-3 py-1 text-sm text-[#26051a] shadow-[3px_3px_0_rgba(38,5,26,0.4)]"
            >
              {taunt}
              <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-[#26051a] bg-white" />
            </div>
          )}
          {nonBtn}
        </div>
      )}

      {/* ——— Reaction toast ——— */}
      {toast && (
        <div
          key={toast.id}
          className={`anim-pop font-display fixed left-1/2 top-[16%] z-[60] w-max max-w-[92vw] -translate-x-1/2 rounded-2xl border-3 px-5 py-3 text-lg sm:text-xl ${
            toast.kind === "oui"
              ? "rotate-[-2deg] border-[#b8123f] bg-[#ff2e63] text-white shadow-[5px_5px_0_rgba(184,18,63,0.6)]"
              : "rotate-[2deg] border-[#22071d] bg-[#47103c] text-[#ffe9d6] shadow-[5px_5px_0_rgba(0,0,0,0.5)]"
          }`}
          style={{ borderWidth: 3 }}
        >
          {toast.text}
        </div>
      )}

      {/* ——— Comic flash (No caught) ——— */}
      {comic && (
        <div
          key={comic.id}
          className="anim-comic font-display pointer-events-none fixed left-1/2 top-1/2 z-[65] w-max -translate-x-1/2 -translate-y-1/2 text-6xl text-[#ffd23f] sm:text-8xl"
          style={{ textShadow: "4px 4px 0 #b8123f, -3px -3px 0 #26051a, 0 0 40px rgba(255,210,63,0.6)" }}
        >
          {comic.text}
        </div>
      )}

      {/* ——— Grand finale ——— */}
      {finale && (
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#26051a]/85 px-6 text-center backdrop-blur-sm">
          <div className="anim-stamp">
            <p className="text-6xl sm:text-7xl">💍</p>
            <h2 className="font-display mt-2 text-5xl text-[#ff2e63] sm:text-7xl" style={{ textShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>
              {answerer.toUpperCase()} SAID YES!
            </h2>
            <p className="font-display mt-3 text-xl text-[#ffd23f] sm:text-2xl">The heart has spoken ♾️</p>
          </div>
        </div>
      )}

      {introVisible && <LevelIntro level={levelIdx} total={numLevels} def={level} onSkip={finishIntro} />}

      <ParticleLayer bursts={bursts} />
    </div>
  );
}
