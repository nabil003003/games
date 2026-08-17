import { useEffect, useRef, useState } from "react";
import { useParty, type Player } from "../store";
import { TRUTHS, TRUTH_TIERS, DARES, type TruthTier } from "../data/content";
import { charById } from "../data/characters";
import { CharSprite, TimerBar, useCountdown } from "../components/ui";
import { sfx } from "../lib/sound";

const TIERS_BY_DIFF: Record<number, string[]> = {
  1: ["easy", "funny", "random"],
  2: ["easy", "funny", "random", "personal", "friendship"],
  3: ["funny", "random", "personal", "friendship", "embarrassing", "relationship"],
  4: ["personal", "embarrassing", "relationship", "hard"],
  5: ["embarrassing", "relationship", "hard", "extreme", "chaos"],
};

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export default function TruthOrDare({ onFinished }: { onFinished: (winners: string[]) => void }) {
  const { players, settings, addPoints, float, announce, trackStat } = useParty();
  const alive = players.filter((p) => p.alive);

  const [phase, setPhase] = useState<"spin" | "choose" | "reveal" | "done">("spin");
  const [active, setActive] = useState<Player | null>(null);
  const [rot, setRot] = useState(0);
  const [choice, setChoice] = useState<"truth" | "dare" | null>(null);
  const [tier, setTier] = useState<TruthTier | null>(null);
  const [card, setCard] = useState<{ text: string; points: number } | null>(null);
  const [outcome, setOutcome] = useState<string | null>(null);
  const spinning = useRef(false);

  const allowedTiers = TRUTH_TIERS.filter((t) => (TIERS_BY_DIFF[settings.difficulty] ?? TIERS_BY_DIFF[2]).includes(t.id));

  // ——— Spin ———
  useEffect(() => {
    if (spinning.current || alive.length === 0) return;
    spinning.current = true;
    sfx.spin();
    const n = alive.length;
    const winnerIdx = Math.floor(Math.random() * n);
    const step = 360 / n;
    // player i sits at angle i*step on the wheel; pointer at top (0deg).
    const base = 360 * 6;
    const jitter = (Math.random() - 0.5) * step * 0.5;
    const target = rot + base + ((360 - winnerIdx * step) % 360) + jitter;
    setRot(target);
    window.setTimeout(() => {
      const a = alive[winnerIdx];
      setActive(a);
      setPhase("choose");
      sfx.tada();
      announce("🎯 " + a.name.toUpperCase(), "Truth… or Dare?", charById(a.charId).color);
      if (a.isBot) botChoose(a);
    }, 3300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const botChoose = (a: Player) => {
    window.setTimeout(() => {
      const c: "truth" | "dare" = Math.random() > 0.5 ? "truth" : "dare";
      setChoice(c);
      reveal(a, c);
    }, 1300);
  };

  const reveal = (a: Player, c: "truth" | "dare") => {
    if (c === "truth") {
      const t = pick(allowedTiers);
      const q = pick(TRUTHS[t.id] ?? TRUTHS.easy);
      setTier(t);
      setCard({ text: q, points: t.points });
    } else {
      const spicyOk = settings.difficulty >= 3;
      const pool = DARES.filter((d) => spicyOk || !d.spicy);
      const d = pick(pool);
      setTier(null);
      setCard({ text: d.text, points: d.points + settings.difficulty * 10 });
    }
    setPhase("reveal");
    sfx.whoosh();
    if (a.isBot) {
      window.setTimeout(() => resolve(a, c, Math.random() < 0.85 ? "accept" : "skip"), 1700);
    }
  };

  const left = useCountdown(
    settings.timer,
    () => active && phase === "reveal" && !active.isBot && resolve(active, choice ?? "truth", "skip"),
    phase === "reveal" && !!active && !active.isBot,
  );

  const resolve = (a: Player, c: "truth" | "dare", result: "accept" | "skip" | "fail") => {
    if (phase === "done") return;
    setPhase("done");
    const pts = card?.points ?? 50;
    let msg = "";
    if (result === "accept") {
      const got = addPoints(a.id, pts);
      if (c === "dare") trackStat(a.id, "dares");
      msg = `+${got} PTS 🎉`;
      float("🎉");
      sfx.coin();
      announce(`✅ ${a.name} DID IT!`, `+${got} points`, "#b8ff29");
    } else if (result === "skip") {
      addPoints(a.id, -50);
      msg = "−50 PTS 🐔";
      sfx.buzz();
      announce(`🐔 ${a.name} CHICKENED OUT`, "−50 points", "#ff8a3d");
    } else {
      addPoints(a.id, -100);
      msg = "−100 PTS 💀";
      sfx.buzz();
      announce(`💀 ${a.name} FAILED`, "−100 points. Ouch.", "#ff4d4d");
    }
    setOutcome(msg);
    window.setTimeout(() => onFinished(result === "accept" ? [a.id] : []), 1900);
  };

  const n = alive.length;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Wheel */}
      {phase === "spin" && (
        <div className="relative mt-4">
          <span className="font-display absolute left-1/2 top-[-14px] z-10 -translate-x-1/2 text-3xl text-[#ffd23f] drop-shadow-[0_3px_0_rgba(0,0,0,0.6)]">▼</span>
          <div
            className="relative h-64 w-64 rounded-full border-8 border-[#341a5e] bg-[#12081f] shadow-[0_0_50px_rgba(155,92,255,0.35),inset_0_0_40px_rgba(0,0,0,0.6)] sm:h-72 sm:w-72"
            style={{
              transform: `rotate(${rot}deg)`,
              transition: "transform 3.1s cubic-bezier(0.12, 0.8, 0.15, 1)",
            }}
          >
            {alive.map((p, i) => {
              const ang = (i * 360) / n;
              return (
                <div key={p.id} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${ang}deg) translateY(-92px)` }}>
                  <div style={{ transform: `rotate(${-ang}deg)` }}>
                    <CharSprite charId={p.charId} size={56} anim="none" />
                  </div>
                </div>
              );
            })}
            <span className="font-display absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl">🎭</span>
          </div>
          <p className="font-display mt-4 text-center text-sm tracking-[0.25em] text-[#8d7bb5]">SPINNING THE WHEEL OF FATE…</p>
        </div>
      )}

      {/* Choose */}
      {phase === "choose" && active && (
        <div className="anim-pop flex flex-col items-center gap-5 text-center">
          <CharSprite charId={active.charId} size={90} anim="dance" />
          <h2 className="font-display text-3xl text-white">
            {active.name}, choose your fate…
          </h2>
          <div className="flex gap-4">
            <button type="button" className="btn btn-pink w-40 rounded-3xl px-6 py-6 text-2xl" onClick={() => { setChoice("truth"); reveal(active, "truth"); }}>
              🗣️ TRUTH
            </button>
            <button type="button" className="btn btn-orange w-40 rounded-3xl px-6 py-6 text-2xl" onClick={() => { setChoice("dare"); reveal(active, "dare"); }}>
              🔥 DARE
            </button>
          </div>
          {active.isBot && <p className="font-display anim-blink text-sm text-[#23e5ff]">🤖 {active.name} is deciding…</p>}
        </div>
      )}

      {/* Reveal card */}
      {phase === "reveal" && active && card && (
        <div className="anim-pop w-full max-w-xl text-center">
          <div className="w-full">
            <TimerBar seconds={left} total={settings.timer} />
          </div>
          <div
            className="card-cream mt-4 p-6 sm:p-8"
            style={{ transform: "rotate(-0.8deg)", borderTop: `10px solid ${tier?.color ?? "#ff8a3d"}` }}
          >
            <p className="font-display text-sm tracking-[0.25em]" style={{ color: tier?.color ?? "#ff8a3d" }}>
              {choice === "truth" ? `🗣️ TRUTH · ${tier?.label.toUpperCase()}` : "🔥 DARE"} · WORTH {card.points} PTS
            </p>
            <p className="font-display mt-3 text-2xl leading-snug text-[#170a2e] sm:text-3xl">{card.text}</p>
          </div>
          {!active.isBot ? (
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn btn-lime rounded-full px-7 py-3.5 text-xl" onClick={() => resolve(active, choice ?? "truth", "accept")}>
                ✅ ACCEPT (+{card.points})
              </button>
              <button type="button" className="btn btn-yellow rounded-full px-7 py-3.5 text-xl" onClick={() => resolve(active, choice ?? "truth", "skip")}>
                🐔 SKIP (−50)
              </button>
              <button type="button" className="btn btn-pink rounded-full px-7 py-3.5 text-xl" onClick={() => resolve(active, choice ?? "truth", "fail")}>
                💀 FAILED (−100)
              </button>
            </div>
          ) : (
            <p className="font-display mt-5 anim-blink text-sm text-[#23e5ff]">🤖 {active.name} is performing…</p>
          )}
        </div>
      )}

      {/* Outcome */}
      {phase === "done" && active && (
        <div className="anim-stamp flex flex-col items-center gap-3">
          <CharSprite charId={active.charId} size={110} anim={outcome?.startsWith("+") ? "dance" : "angry"} />
          <p className="font-display text-5xl text-white drop-shadow-[0_4px_0_rgba(0,0,0,0.5)]">{outcome}</p>
        </div>
      )}
    </div>
  );
}
