import { useEffect, useRef, useState } from "react";
import { useParty, type Player } from "../store";
import { charById } from "../data/characters";
import { CharSprite, BetPicker, Handoff } from "../components/ui";
import { sfx } from "../lib/sound";

type MoveId = "punch" | "heavy" | "block" | "special";
const MOVES: Record<MoveId, { name: string; emoji: string }> = {
  punch: { name: "Punch", emoji: "👊" },
  heavy: { name: "Heavy", emoji: "💢" },
  block: { name: "Block", emoji: "🛡️" },
  special: { name: "Special", emoji: "✨" },
};

interface FxState {
  hit: 0 | 1 | null; // index in pair that got hit
  log: string[];
}

export default function FightNight({ onFinished }: { onFinished: (winners: string[]) => void }) {
  const { players, addPoints, float, announce, eliminate, trackStat } = useParty();
  const alive = players.filter((p) => p.alive);
  const pair: [Player, Player] = [alive[0], alive[1] ?? alive[0]];

  const [phase, setPhase] = useState<"bet" | "pick" | "resolve" | "done">("bet");
  const [bet, setBet] = useState(0);
  const [hp, setHp] = useState<[number, number]>([12, 12]);
  const [moves, setMoves] = useState<[MoveId | null, MoveId | null]>([null, null]);
  const [picker, setPicker] = useState(0);
  const [specialUsed, setSpecialUsed] = useState<[boolean, boolean]>([false, false]);
  const [fx, setFx] = useState<FxState>({ hit: null, log: [] });
  const [winner, setWinner] = useState<Player | null>(null);
  const [ready, setReady] = useState(false);
  const busy = useRef(false);
  const hpRef = useRef<[number, number]>([12, 12]);
  hpRef.current = hp;

  const pickMove = (i: 0 | 1, m: MoveId) => {
    if (m === "special" && specialUsed[i]) return;
    sfx.click();
    const next: [MoveId | null, MoveId | null] = i === 0 ? [m, moves[1]] : [moves[0], m];
    setMoves(next);
    if (m === "special") setSpecialUsed((s) => (i === 0 ? [true, s[1]] : [s[0], true]));
    if (i === 0) {
      setPicker(1);
      setReady(false);
    } else setPhase("resolve");
  };

  // bot picks
  useEffect(() => {
    if (phase !== "pick" || busy.current) return;
    const p = pair[picker];
    if (!p.isBot) return;
    const t = window.setTimeout(() => {
      const opts: MoveId[] = ["punch", "punch", "heavy", "block"];
      if (!specialUsed[picker as 0 | 1]) opts.push("special", "special");
      pickMove(picker as 0 | 1, opts[Math.floor(Math.random() * opts.length)]);
    }, 1100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, picker]);

  // resolve when both picked
  useEffect(() => {
    if (phase !== "resolve" || !moves[0] || !moves[1] || busy.current) return;
    busy.current = true;
    resolveRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const log = (s: string) => setFx((f) => ({ ...f, log: [...f.log.slice(-4), s] }));

  const applyDamage = (target: 0 | 1, dmg: number) => {
    sfx.hit();
    setFx((f) => ({ ...f, hit: target }));
    float(["💥", "⭐", "💫"][Math.floor(Math.random() * 3)], target === 0 ? 30 : 70, 40);
    window.setTimeout(() => setFx((f) => ({ ...f, hit: null })), 450);
    setHp((h) => {
      const next: [number, number] = target === 0 ? [Math.max(0, h[0] - dmg), h[1]] : [h[0], Math.max(0, h[1] - dmg)];
      return next;
    });
  };

  const resolveRound = () => {
    const [m0, m1] = moves;
    if (!m0 || !m1) return;
    let d0 = 0; // damage dealt by player 0
    let d1 = 0;
    let heal0 = 0;
    let heal1 = 0;
    const c0 = charById(pair[0].charId);
    const c1 = charById(pair[1].charId);

    const attackDmg = (m: MoveId, idx: 0 | 1): number => {
      if (m === "punch") return 2;
      if (m === "heavy") return Math.random() < 0.55 ? 4 : 0; // miss chance
      if (m === "special") {
        const c = charById(pair[idx].charId);
        // specials: 3-5 damage or utility handled below
        if (c.id === "chicken") return 3;
        if (c.id === "potato") return 4;
        if (c.id === "penguin") return 3;
        if (c.id === "robot") return 3;
        if (c.id === "cat") return 0;
        if (c.id === "alien") return 2;
        if (c.id === "wizard") return Math.random() < 0.5 ? 5 : 0;
        if (c.id === "rex") return 5;
        return 3;
      }
      return 0;
    };

    d0 = attackDmg(m0, 0);
    d1 = attackDmg(m1, 1);

    // specials utility
    if (m0 === "special") {
      if (c0.id === "cat") { heal0 = 4; log(`✨ ${pair[0].name} used ${c0.special.name} — healed 4 HP!`); }
      if (c0.id === "wizard" && d0 === 0) { heal0 = 3; log(`🔮 ${pair[0].name}'s spell fizzled… healed 3 instead!`); }
      if (c0.id === "pizza") heal0 = 1;
      if (d0 > 0) log(`${c0.special.emoji} ${pair[0].name} unleashed ${c0.special.name}!`);
    }
    if (m1 === "special") {
      if (c1.id === "cat") { heal1 = 4; log(`✨ ${pair[1].name} used ${c1.special.name} — healed 4 HP!`); }
      if (c1.id === "wizard" && d1 === 0) { heal1 = 3; log(`🔮 ${pair[1].name}'s spell fizzled… healed 3 instead!`); }
      if (c1.id === "pizza") heal1 = 1;
      if (d1 > 0) log(`${c1.special.emoji} ${pair[1].name} unleashed ${c1.special.name}!`);
    }

    // blocks halve incoming & heal 1
    if (m0 === "block") { d1 = Math.ceil(d1 / 2); heal0 = 1; log(`🛡️ ${pair[0].name} blocked!`); }
    if (m1 === "block") { d0 = Math.ceil(d0 / 2); heal1 = 1; log(`🛡️ ${pair[1].name} blocked!`); }

    if (m0 === "heavy" && d0 === 0) log(`💨 ${pair[0].name}'s HEAVY missed! Whoops.`);
    if (m1 === "heavy" && d1 === 0) log(`💨 ${pair[1].name}'s HEAVY missed! Whoops.`);
    if (m0 === "punch") log(`👊 ${pair[0].name} punched for 2!`);
    if (m1 === "punch") log(`👊 ${pair[1].name} punched for 2!`);

    window.setTimeout(() => {
      if (d1 > 0) applyDamage(0, d1);
      if (d0 > 0) window.setTimeout(() => applyDamage(1, d0), 250);
      setHp((h) => [Math.min(12, h[0] + heal0), Math.min(12, h[1] + heal1)]);
    }, 400);

    window.setTimeout(() => {
      const h = hpRef.current;
      if (h[0] <= 0 || h[1] <= 0) {
        const wIdx = h[0] <= 0 ? 1 : 0;
        finish(pair[wIdx], pair[1 - wIdx], wIdx);
      } else {
        setMoves([null, null]);
        setPicker(0);
        setReady(false);
        setPhase("pick");
        busy.current = false;
      }
    }, 1400);
  };

  const finish = (w: Player, l: Player, wIdx: number) => {
    setWinner(w);
    setPhase("done");
    const gain = 150 + bet;
    addPoints(w.id, gain);
    addPoints(l.id, -(40 + bet));
    trackStat(w.id, "fightWins");
    eliminate(l.id);
    sfx.tada();
    announce(`🏆 ${w.name.toUpperCase()} WINS THE BRAWL!`, `+${gain} pts · ${l.name} is knocked out 💀`, charById(w.charId).color);
    float("🏆");
    void wIdx;
    window.setTimeout(() => onFinished([w.id]), 2400);
  };

  /* ————— Render ————— */

  if (phase === "bet") {
    return (
      <div className="anim-pop flex w-full max-w-md flex-col items-center gap-5 text-center">
        <p className="font-display text-sm tracking-[0.3em] text-[#ff8a3d]">🥊 FIGHT NIGHT — CARTOON BEATDOWN 🥊</p>
        <div className="flex items-center gap-5">
          <CharSprite charId={pair[0].charId} size={90} anim="angry" />
          <span className="font-display anim-blink text-5xl text-[#ff4d4d]">VS</span>
          <CharSprite charId={pair[1].charId} size={90} anim="angry" />
        </div>
        <p className="font-display text-2xl text-white">{pair[0].name} vs {pair[1].name}</p>
        <p className="max-w-sm text-sm font-bold text-[#c9b8e8]">
          Secret moves, simultaneous resolve. {charById(pair[0].charId).special.name} vs {charById(pair[1].charId).special.name}. Loser sits down. 💀
        </p>
        <BetPicker max={Math.max(0, Math.min(pair[0].score, pair[1].score))} value={bet} onChange={setBet} />
        <button type="button" className="btn btn-orange rounded-full px-10 py-4 text-2xl" onClick={() => { setPhase("pick"); sfx.spin(); announce("🥊 DING DING!", "Pick your moves in secret", "#ff8a3d"); }}>
          RING THE BELL 🔔
        </button>
      </div>
    );
  }

  const hpBar = (i: 0 | 1) => (
    <div className="w-full">
      <div className="flex justify-between text-[10px] font-bold text-[#8d7bb5]">
        <span className="font-display">{pair[i].name}</span>
        <span>{hp[i]}/12</span>
      </div>
      <div className="h-4 overflow-hidden rounded-full border-2 border-black/50 bg-black/40">
        <div
          className="barber h-full rounded-full transition-all duration-500"
          style={{ width: `${(hp[i] / 12) * 100}%`, background: hp[i] > 6 ? "#b8ff29" : hp[i] > 3 ? "#ffd23f" : "#ff4d4d" }}
        />
      </div>
    </div>
  );

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-5">
      {/* Arena */}
      <div className="relative w-full rounded-3xl border-4 border-[#341a5e] bg-gradient-to-b from-[#241245] to-[#12081f] p-5 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)]">
        <div className="grid grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={pair[i].id} className="flex flex-col items-center gap-2">
              {hpBar(i as 0 | 1)}
              <div className={`relative ${fx.hit === i ? "anim-hit" : ""} ${winner && winner.id !== pair[i].id ? "opacity-40" : ""}`}>
                <CharSprite
                  charId={pair[i].charId}
                  size={100}
                  anim={winner ? (winner.id === pair[i].id ? "dance" : "dead") : fx.hit === i ? "angry" : "idle"}
                />
                {winner?.id === pair[i].id && <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-2xl">👑</span>}
              </div>
              <p className="font-display text-sm text-white">{pair[i].name}</p>
              <p className="text-[10px] font-bold text-[#8d7bb5]">{charById(pair[i].charId).special.emoji} {charById(pair[i].charId).special.name}</p>
            </div>
          ))}
        </div>
        {/* Log */}
        <div className="mt-3 min-h-[60px] rounded-xl bg-black/30 p-2 text-center">
          {fx.log.slice(-3).map((l, i) => (
            <p key={i} className="anim-pop font-display text-xs text-[#ffd23f]">{l}</p>
          ))}
          {fx.log.length === 0 && <p className="font-display text-xs text-[#8d7bb5]">The crowd roars… 🍿</p>}
        </div>
      </div>

      {/* Move picking */}
      {phase === "pick" && !pair[picker].isBot && !ready && (
        <Handoff
          player={pair[picker]}
          title={`SECRET MOVE — PLAYER ${picker + 1}/2`}
          sub="Pick your move. Your rival must NOT look! 🙈"
          onReady={() => setReady(true)}
        />
      )}
      {phase === "pick" && (ready || pair[picker].isBot) && (
        <div className="flex flex-wrap justify-center gap-3">
          {pair[picker].isBot ? (
            <p className="font-display anim-blink text-sm text-[#23e5ff]">🤖 {pair[picker].name} is choosing a move…</p>
          ) : (
            (Object.keys(MOVES) as MoveId[]).map((m) => {
              const disabled = m === "special" && specialUsed[picker as 0 | 1];
              return (
                <button
                  key={m}
                  type="button"
                  disabled={disabled}
                  onClick={() => pickMove(picker as 0 | 1, m)}
                  className="btn btn-dark w-28 rounded-2xl px-3 py-4 text-lg"
                >
                  <span className="block text-3xl">{MOVES[m].emoji}</span>
                  {MOVES[m].name.toUpperCase()}
                  {m === "special" && (
                    <span className="mt-1 block text-[9px] font-sans font-bold normal-case text-[#9b5cff]">
                      {disabled ? "USED" : charById(pair[picker].charId).special.name}
                    </span>
                  )}
                  {m === "heavy" && <span className="mt-1 block text-[9px] font-sans font-bold text-[#ff8a3d]">4 DMG · may miss</span>}
                  {m === "punch" && <span className="mt-1 block text-[9px] font-sans font-bold text-[#b8ff29]">2 DMG · reliable</span>}
                  {m === "block" && <span className="mt-1 block text-[9px] font-sans font-bold text-[#23e5ff]">halves dmg · +1 HP</span>}
                </button>
              );
            })
          )}
        </div>
      )}

      {phase === "resolve" && (
        <p className="font-display anim-blink text-lg text-[#ffd23f]">💥 CLASH! 💥</p>
      )}

      {phase === "done" && winner && (
        <div className="anim-stamp text-center">
          <p className="font-display text-3xl" style={{ color: charById(winner.charId).color }}>
            {winner.name.toUpperCase()} STANDS VICTORIOUS!
          </p>
        </div>
      )}
    </div>
  );
}
