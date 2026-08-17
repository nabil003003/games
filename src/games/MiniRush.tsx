import { useEffect, useRef, useState } from "react";
import { useParty, type Player } from "../store";
import { QUIZ } from "../data/content";
import { CharSprite, BetPicker, TimerBar, useCountdown } from "../components/ui";
import { sfx } from "../lib/sound";

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

type Kind = "reaction" | "quiz" | "odd" | "tap";
const KINDS: { id: Kind; name: string; emoji: string }[] = [
  { id: "reaction", name: "LIGHTNING REFLEXES", emoji: "⚡" },
  { id: "quiz", name: "SPEED QUIZ", emoji: "🧠" },
  { id: "odd", name: "ODD ONE OUT", emoji: "👁️" },
  { id: "tap", name: "TAP STORM", emoji: "👆" },
];

const EMOJI_PAIRS: [string, string][] = [
  ["😀", "😃"], ["🐶", "🐺"], ["🍎", "🍅"], ["🌝", "🌕"], ["🐔", "🐤"],
  ["🎈", "🏮"], ["🍩", "🥯"], ["🦋", "🐛"], ["⚽", "🏀"], ["🌵", "🥒"],
];

export default function MiniRush({ onFinished }: { onFinished: (winners: string[]) => void }) {
  const { players, addPoints, float, announce } = useParty();
  const alive = players.filter((p) => p.alive);

  const [kind] = useState(() => pick(KINDS));
  const [phase, setPhase] = useState<"bet" | "play" | "results">("bet");
  const [bet, setBet] = useState(0);
  const [idx, setIdx] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [winnerIds, setWinnerIds] = useState<string[]>([]);
  const finished = useRef(false);

  const current = alive[Math.min(idx, alive.length - 1)];

  const recordScore = (id: string, score: number) => {
    sfx.coin();
    const next = { ...scores, [id]: score };
    setScores(next);
    if (idx + 1 >= alive.length) {
      // determine winners
      const higherBetter = kind.id !== "reaction" && kind.id !== "odd";
      const vals = Object.values(next);
      const best = higherBetter ? Math.max(...vals) : Math.min(...vals);
      const winners = Object.entries(next).filter(([, v]) => v === best).map(([id2]) => id2);
      setWinnerIds(winners);
      winners.forEach((w) => addPoints(w, 150 + bet));
      alive.filter((p) => !winners.includes(p.id)).forEach((p) => addPoints(p.id, 10));
      announce("🏁 RESULTS IN!", winners.map((w) => alive.find((p) => p.id === w)?.name).join(" & ") + " take it!", "#ffd23f");
      float("🏁");
      setPhase("results");
      window.setTimeout(() => {
        if (!finished.current) {
          finished.current = true;
          onFinished(winners);
        }
      }, 2600);
    } else {
      setIdx((i) => i + 1);
    }
  };

  const botPlay = () => {
    window.setTimeout(() => {
      if (kind.id === "reaction") recordScore(current.id, 350 + Math.floor(Math.random() * 550));
      else if (kind.id === "quiz") recordScore(current.id, Math.random() < 0.55 ? 1 : 0);
      else if (kind.id === "odd") recordScore(current.id, 2500 + Math.floor(Math.random() * 3500));
      else recordScore(current.id, 12 + Math.floor(Math.random() * 20));
    }, 1800);
  };

  useEffect(() => {
    if (phase === "play" && current.isBot) botPlay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, idx]);

  const scoreLabel = (id: string) => {
    const s = scores[id];
    if (s === undefined) return "…";
    if (kind.id === "reaction") return s > 9000 ? "FOUL 💀" : `${s}ms`;
    if (kind.id === "quiz") return s === 1 ? "✅" : "❌";
    if (kind.id === "odd") return `${(s / 1000).toFixed(1)}s`;
    return `${s} taps`;
  };

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-5">
      {phase === "bet" && (
        <div className="anim-pop flex flex-col items-center gap-4 text-center">
          <p className="font-display text-sm tracking-[0.3em] text-[#ffd23f]">⚡ MINI-GAME RUSH — RANDOM DRAW ⚡</p>
          <div className="card-cream anim-wobble px-10 py-6">
            <p className="text-6xl">{kind.emoji}</p>
            <p className="font-display mt-2 text-3xl text-[#170a2e]">{kind.name}</p>
          </div>
          <p className="max-w-md text-sm font-bold text-[#c9b8e8]">
            {kind.id === "reaction" && "Wait for GREEN, then tap as fast as you can. Tap too early and it's a foul!"}
            {kind.id === "quiz" && "One question per player. 10 seconds. No thinking, only vibes."}
            {kind.id === "odd" && "One emoji doesn't belong. Find it. Fastest eyes win."}
            {kind.id === "tap" && "Tap the button as many times as you can in 5 seconds!"}
          </p>
          <BetPicker max={Math.min(...alive.map((p) => p.score), 500)} value={bet} onChange={setBet} />
          <button type="button" className="btn btn-yellow rounded-full px-10 py-4 text-2xl" onClick={() => { setPhase("play"); sfx.spin(); }}>
            PLAY! {kind.emoji}
          </button>
        </div>
      )}

      {phase === "play" && (
        <>
          <div className="flex items-center gap-3">
            <CharSprite charId={current.charId} size={56} anim={current.isBot ? "idle" : "dance"} />
            <p className="font-display text-xl text-white">
              {current.name}'s turn <span className="text-[#8d7bb5]">({idx + 1}/{alive.length})</span>
            </p>
          </div>
          {/* mini score strip */}
          <div className="flex flex-wrap justify-center gap-2">
            {alive.map((p) => (
              <span key={p.id} className={`chip font-display px-2.5 py-1 text-[10px] ${p.id === current.id ? "text-[#ffd23f]" : "text-[#8d7bb5]"}`}>
                {p.name}: {scoreLabel(p.id)}
              </span>
            ))}
          </div>
          {current.isBot ? (
            <p className="font-display anim-blink text-sm text-[#23e5ff]">🤖 {current.name} is playing…</p>
          ) : (
            <>
              {kind.id === "reaction" && <ReactionGame key={idx} onDone={(ms) => recordScore(current.id, ms)} />}
              {kind.id === "quiz" && <QuizGame key={idx} onDone={(ok) => recordScore(current.id, ok ? 1 : 0)} />}
              {kind.id === "odd" && <OddGame key={idx} onDone={(ms) => recordScore(current.id, ms)} />}
              {kind.id === "tap" && <TapGame key={idx} onDone={(n) => recordScore(current.id, n)} />}
            </>
          )}
        </>
      )}

      {phase === "results" && (
        <div className="anim-stamp flex flex-col items-center gap-4 text-center">
          <p className="text-6xl">🏁</p>
          <div className="w-full max-w-sm space-y-1.5">
            {[...alive]
              .sort((a, b) => {
                const hb = kind.id !== "reaction" && kind.id !== "odd";
                return hb ? (scores[b.id] ?? 0) - (scores[a.id] ?? 0) : (scores[a.id] ?? 9999) - (scores[b.id] ?? 9999);
              })
              .map((p) => (
                <div key={p.id} className={`flex items-center gap-2 rounded-xl px-3 py-1.5 ${winnerIds.includes(p.id) ? "bg-[#b8ff29]/15" : "bg-white/5"}`}>
                  <CharSprite charId={p.charId} size={30} anim={winnerIds.includes(p.id) ? "dance" : "none"} />
                  <span className="font-display flex-1 text-left text-sm text-white">{p.name}</span>
                  <span className="font-display text-xs text-[#ffd23f]">{scoreLabel(p.id)}</span>
                  {winnerIds.includes(p.id) && <span>👑</span>}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ————— Reaction ————— */
function ReactionGame({ onDone }: { onDone: (ms: number) => void }) {
  const [state, setState] = useState<"wait" | "go" | "foul">("wait");
  const goAt = useRef(0);
  useEffect(() => {
    const t = window.setTimeout(() => {
      goAt.current = performance.now();
      setState("go");
      sfx.pop();
    }, 1200 + Math.random() * 2400);
    return () => clearTimeout(t);
  }, []);
  return (
    <button
      type="button"
      onClick={() => {
        if (state === "wait") {
          setState("foul");
          sfx.buzz();
          window.setTimeout(() => onDone(99999), 900);
        } else if (state === "go") {
          onDone(Math.round(performance.now() - goAt.current));
        }
      }}
      className={`btn h-48 w-64 rounded-3xl text-3xl sm:w-80 ${state === "go" ? "btn-lime" : state === "foul" ? "btn-pink" : "btn-dark"}`}
    >
      {state === "wait" && "WAIT FOR GREEN…"}
      {state === "go" && "TAP TAP TAP!! ⚡"}
      {state === "foul" && "TOO EARLY! 💀"}
    </button>
  );
}

/* ————— Speed quiz ————— */
function QuizGame({ onDone }: { onDone: (ok: boolean) => void }) {
  const [q] = useState(() => pick(QUIZ));
  const left = useCountdown(10, () => onDone(false), true);
  return (
    <div className="w-full max-w-md text-center">
      <TimerBar seconds={left} total={10} danger />
      <div className="card-cream mt-3 p-5">
        <p className="text-3xl">{q.emoji}</p>
        <p className="font-display mt-1 text-xl text-[#170a2e]">{q.q}</p>
        <div className="mt-4 flex flex-col gap-2">
          {q.options.map((o, i) => (
            <button key={o} type="button" onClick={() => { if (i === q.answer) sfx.coin(); else sfx.buzz(); onDone(i === q.answer); }} className="btn btn-violet rounded-2xl px-4 py-3 text-lg">
              {o}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ————— Odd one out ————— */
function OddGame({ onDone }: { onDone: (ms: number) => void }) {
  const start = useRef(performance.now());
  const [grid] = useState(() => {
    const [base, odd] = pick(EMOJI_PAIRS);
    const oddIdx = Math.floor(Math.random() * 12);
    return Array.from({ length: 12 }, (_, i) => (i === oddIdx ? odd : base)).map((e, i) => ({ e, i, odd: e === odd }));
  });
  return (
    <div className="grid grid-cols-4 gap-2">
      {grid.map((c) => (
        <button
          key={c.i}
          type="button"
          onClick={() => {
            const ms = Math.round(performance.now() - start.current);
            if (c.odd) { sfx.coin(); onDone(ms); }
            else { sfx.buzz(); start.current -= 1500; floatShake(); }
          }}
          className="btn btn-dark flex h-16 w-16 items-center justify-center rounded-2xl text-3xl sm:h-20 sm:w-20"
          aria-label={`Emoji ${c.i + 1}`}
        >
          {c.e}
        </button>
      ))}
    </div>
  );
}

function floatShake() {
  document.body.style.animation = "none";
  window.setTimeout(() => {
    document.body.style.animation = "";
  }, 10);
}

/* ————— Tap storm ————— */
function TapGame({ onDone }: { onDone: (n: number) => void }) {
  const [count, setCount] = useState(0);
  const [left, setLeft] = useState(5);
  const doneRef = useRef(false);
  useEffect(() => {
    const t = window.setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          window.clearInterval(t);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    if (left === 0 && !doneRef.current) {
      doneRef.current = true;
      onDone(count);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="font-display text-2xl text-[#ffd23f]">{left}s</p>
      <button
        type="button"
        onClick={() => { setCount((c) => c + 1); sfx.click(); }}
        className="btn btn-pink h-40 w-64 rounded-full text-4xl"
      >
        👆 {count}
      </button>
      <p className="font-display text-xs tracking-widest text-[#8d7bb5]">MASH. MASH. MASH.</p>
    </div>
  );
}
