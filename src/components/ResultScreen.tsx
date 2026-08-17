import { useEffect, useMemo, useState } from "react";
import { GAGES, getProfile, type QuestionDef } from "../data/questions";
import type { Answer } from "./GameScreen";
import { sfx } from "../lib/sound";

interface Props {
  answers: Answer[];
  dodges: number;
  asker: string;
  answerer: string;
  questions: QuestionDef[];
  custom: boolean;
  onReplay: () => void;
  onHome: () => void;
}

const CONFETTI_COLORS = ["#ff2e63", "#ffd23f", "#2ec4b6", "#ff8a5c", "#ff7eb6", "#fff3e4"];

export default function ResultScreen({ answers, dodges, asker, answerer, questions, custom, onReplay, onHome }: Props) {
  const oui = answers.filter((a) => a.answer === "oui").length;
  const non = answers.length - oui;
  const total = questions.length;
  const pct = Math.round((oui / total) * 100);
  const profile = getProfile(pct);
  const avgMs = answers.reduce((s, a) => s + a.ms, 0) / Math.max(1, answers.length);

  const [shown, setShown] = useState(0);
  const [gageIdx, setGageIdx] = useState(() => Math.floor(Math.random() * GAGES.length));

  // Animated counter
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const dur = 1500;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(eased * pct));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    sfx.tada();
    return () => cancelAnimationFrame(raf);
  }, [pct]);

  const confetti = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        left: (i * 41 + 7) % 100,
        delay: -((i * 0.53) % 6),
        dur: 3.6 + ((i * 1.31) % 3.4),
        size: 7 + ((i * 3) % 8),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: i % 3 === 0,
        spin: ((i * 97) % 720) - 360,
      })),
    [],
  );

  const balloons = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        left: (i * 29 + 5) % 100,
        delay: -((i * 1.9) % 12),
        dur: 9 + ((i * 2.3) % 6),
        size: 22 + ((i * 9) % 22),
        r: ((i * 53) % 40) - 20,
        char: ["❤️", "💖", "💘", "🎈", "💝"][i % 5],
      })),
    [],
  );

  const gage = GAGES[gageIdx]
    .replace("{answerer}", answerer)
    .replace("{asker}", asker);

  return (
    <div className="relative z-10 min-h-[100dvh] px-4 pb-16 pt-12">
      {/* Confetti & balloons */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        {confetti.map((c, i) => (
          <span
            key={`c-${i}`}
            className="confetti-piece"
            style={{
              left: `${c.left}%`,
              width: c.size,
              height: c.round ? c.size : c.size * 1.6,
              backgroundColor: c.color,
              borderRadius: c.round ? "50%" : 3,
              ["--dur" as string]: `${c.dur}s`,
              ["--delay" as string]: `${c.delay}s`,
              ["--spin" as string]: `${c.spin}deg`,
            }}
          />
        ))}
        {balloons.map((b, i) => (
          <span
            key={`b-${i}`}
            className="balloon"
            style={{
              left: `${b.left}%`,
              fontSize: b.size,
              ["--dur" as string]: `${b.dur}s`,
              ["--delay" as string]: `${b.delay}s`,
              ["--r" as string]: `${b.r}deg`,
            }}
          >
            {b.char}
          </span>
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-3xl">
        <p className="anim-pop font-display text-center text-sm tracking-[0.3em] text-[#ffd23f]">
          🥁 THE RESULTS ARE IN 🥁
        </p>

        {/* Couple profile */}
        <div className="anim-stamp mt-4 text-center">
          <span className="text-6xl sm:text-7xl">{profile.emoji}</span>
          <h1
            className="font-display mt-2 text-5xl leading-none sm:text-7xl"
            style={{ color: profile.color, textShadow: "0 6px 0 rgba(0,0,0,0.4)" }}
          >
            {profile.title.toUpperCase()}
          </h1>
          {custom && (
            <p className="font-display mt-3 inline-block rotate-[-1.5deg] rounded-full border-2 border-[#26051a] bg-[#ffd23f] px-4 py-1 text-xs tracking-wider text-[#26051a] shadow-[3px_3px_0_rgba(38,5,26,0.4)]">
              ✍️ {total} QUESTIONS HAND-PICKED BY {asker.toUpperCase()}
            </p>
          )}
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          {/* Score heart */}
          <div className="flex flex-col items-center gap-5">
            <div className="relative flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="h-48 w-48 drop-shadow-[0_10px_30px_rgba(255,46,99,0.45)] sm:h-56 sm:w-56" aria-hidden="true">
                <defs>
                  <linearGradient id="heartGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ff7eb6" />
                    <stop offset="55%" stopColor="#ff2e63" />
                    <stop offset="100%" stopColor="#ff8a5c" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 21s-7.5-4.6-10-9.2C.5 8.6 2.4 4.5 6.2 4.1 8.6 3.8 10.8 5 12 7c1.2-2 3.4-3.2 5.8-2.9 3.8.4 5.7 4.5 4.2 7.7C19.5 16.4 12 21 12 21z"
                  fill="url(#heartGrad)"
                  stroke="#26051a"
                  strokeWidth="1.1"
                  style={{ transformOrigin: "center", animation: "heartbeat 1.3s ease-in-out infinite" }}
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-display block text-5xl text-white drop-shadow-[0_3px_0_rgba(184,18,63,0.9)] sm:text-6xl">
                  {shown}%
                </span>
                <span className="font-display text-[11px] tracking-[0.2em] text-white/90">LOVE SCORE</span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid w-full grid-cols-2 gap-3">
              <div className="sticker rounded-[18px] px-3 py-3 text-center" style={{ transform: "rotate(-2deg)" }}>
                <span className="font-display block text-3xl text-[#ff2e63]">{oui}</span>
                <span className="text-xs font-bold text-[#6b3a55]">enthusiastic YES ❤️</span>
              </div>
              <div className="sticker-dark rounded-[18px] px-3 py-3 text-center" style={{ transform: "rotate(1.5deg)" }}>
                <span className="font-display block text-3xl text-[#ff7eb6]">{non}</span>
                <span className="text-xs font-bold text-[#e8c7da]">NO 😈 caught</span>
              </div>
              <div className="sticker rounded-[18px] px-3 py-3 text-center" style={{ transform: "rotate(1.8deg)", backgroundColor: "#ffd23f", borderColor: "#26051a" }}>
                <span className="font-display block text-3xl text-[#26051a]">{dodges}</span>
                <span className="text-xs font-bold text-[#5c4300]">No-button escapes 💨</span>
              </div>
              <div className="sticker rounded-[18px] px-3 py-3 text-center" style={{ transform: "rotate(-1.5deg)", backgroundColor: "#2ec4b6", borderColor: "#083a35" }}>
                <span className="font-display block text-3xl text-[#083a35]">{(avgMs / 1000).toFixed(1)}s</span>
                <span className="text-xs font-bold text-[#083a35]/80">avg. thinking time ⚡</span>
              </div>
            </div>
          </div>

          {/* Message + dare + recap */}
          <div className="flex flex-col gap-5">
            <div className="sticker anim-pop rounded-[22px] px-5 py-5" style={{ transform: "rotate(1deg)" }}>
              <p className="font-display text-sm tracking-widest text-[#ff2e63]">THE VERDICT 💌</p>
              <p className="mt-2 text-base font-bold leading-relaxed text-[#3d1529]">
                {profile.msg(asker, answerer, oui, non)}
              </p>
              {dodges >= 6 && (
                <p className="mt-3 rounded-xl bg-[#ffe9d6] px-3 py-2 text-sm font-bold text-[#8a5a74]">
                  🏅 Special mention: the No button ran a marathon ({dodges} escapes). It's requesting paid leave.
                </p>
              )}
            </div>

            {/* Dare */}
            <div
              className="anim-pop rounded-[22px] border-3 border-dashed border-[#ffd23f] bg-[#3d0a24] px-5 py-5 text-center"
              style={{ borderWidth: 3, transform: "rotate(-1deg)" }}
            >
              <p className="font-display text-sm tracking-[0.25em] text-[#ffd23f]">🎟️ DARE OF THE DAY</p>
              <p className="mt-2 text-lg font-bold leading-snug text-[#fff3e4]">{gage}</p>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setGageIdx((i) => (i + 1 + Math.floor(Math.random() * (GAGES.length - 1))) % GAGES.length);
                }}
                className="btn-3d btn-start font-display mt-4 rounded-full px-5 py-2 text-base"
              >
                ANOTHER ONE 🎲
              </button>
            </div>

            {/* Answer recap */}
            <div className="sticker-dark rounded-[22px] px-5 py-4">
              <p className="font-display text-sm tracking-[0.25em] text-[#ff7eb6]">📜 THE FULL RECAP</p>
              <ul className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-1">
                {answers.map((a) => (
                  <li key={a.q} className="flex items-start gap-2 text-sm font-semibold text-[#e8c7da]">
                    <span className="mt-0.5 shrink-0 text-base">{a.answer === "oui" ? "❤️" : "💔"}</span>
                    <span>
                      <span className="font-display mr-1 text-xs text-[#ffd23f]">Q{a.q + 1}</span>
                      {questions[a.q].text.replace(/\{partner\}/g, asker)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  onReplay();
                }}
                className="btn-3d btn-oui font-display flex-1 rounded-full px-8 py-4 text-2xl"
              >
                🔄 PLAY AGAIN
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onHome();
                }}
                className="btn-3d btn-non font-display flex-1 rounded-full px-6 py-4 text-lg"
              >
                {custom ? "✍️ MAKE A NEW GAME" : "⌂ HOME"}
              </button>
            </div>
          </div>
        </div>

        <p className="font-display mt-10 text-center text-xs tracking-[0.25em] text-[#ff7eb6]/60">
          MADE WITH ❤️ FOR {asker.toUpperCase()} & {answerer.toUpperCase()}
        </p>
      </div>
    </div>
  );
}
