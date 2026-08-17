import { useEffect, useState } from "react";
import { useParty, type Player } from "../store";
import { charById } from "../data/characters";
import { CharSprite, TimerBar, useCountdown, BetPicker } from "../components/ui";
import { sfx } from "../lib/sound";

const SIZE = 5;
const WIN_LEN = 5;

type Cell = string | null; // player id

const LINES: number[][] = (() => {
  const lines: number[][] = [];
  for (let r = 0; r < SIZE; r++) lines.push(Array.from({ length: SIZE }, (_, c) => r * SIZE + c));
  for (let c = 0; c < SIZE; c++) lines.push(Array.from({ length: SIZE }, (_, r) => r * SIZE + c));
  lines.push(Array.from({ length: SIZE }, (_, i) => i * SIZE + i));
  lines.push(Array.from({ length: SIZE }, (_, i) => i * SIZE + (SIZE - 1 - i)));
  return lines;
})();

const checkWin = (board: Cell[], id: string) => LINES.some((l) => l.every((i) => board[i] === id));

type PowerId = "bomb" | "double" | "steal" | "freeze";
const POWERS: Record<PowerId, { name: string; emoji: string; desc: string }> = {
  bomb: { name: "BOMB", emoji: "💣", desc: "Destroy one enemy tile" },
  double: { name: "DOUBLE", emoji: "⚡", desc: "Place two tiles this turn" },
  steal: { name: "STEAL", emoji: "🧲", desc: "Flip one enemy tile to yours" },
  freeze: { name: "FREEZE", emoji: "🧊", desc: "Enemy skips their next turn" },
};

export default function XOArena({ onFinished }: { onFinished: (winners: string[]) => void }) {
  const { players, settings, addPoints, float, announce, eliminate } = useParty();
  const alive = players.filter((p) => p.alive);
  const [p1, p2] = [alive[0], alive[1] ?? alive[0]];

  const [board, setBoard] = useState<Cell[]>(() => Array(SIZE * SIZE).fill(null));
  const [turn, setTurn] = useState(0); // index into pair
  const [winner, setWinner] = useState<Player | null>(null);
  const [draw, setDraw] = useState(false);
  const [bet, setBet] = useState(0);
  const [phase, setPhase] = useState<"bet" | "play" | "done">("bet");
  const [power, setPower] = useState<[PowerId | null, PowerId | null]>(() => {
    if (!settings.powerUps) return [null, null];
    const ids = Object.keys(POWERS) as PowerId[];
    return [ids[Math.floor(Math.random() * ids.length)], ids[Math.floor(Math.random() * ids.length)]];
  });
  const [powerUsed, setPowerUsed] = useState<[boolean, boolean]>([false, false]);
  const [powerArmed, setPowerArmed] = useState<PowerId | null>(null);
  const [placementsLeft, setPlacementsLeft] = useState(1);
  const [skipNext, setSkipNext] = useState<[boolean, boolean]>([false, false]);
  const [hitCell, setHitCell] = useState<number | null>(null);
  const [doneRef] = useState(() => ({ current: false }));

  const pair: [Player, Player] = [p1, p2];
  const current = pair[turn];
  const enemy = pair[1 - turn];

  const left = useCountdown(
    settings.timer,
    () => {
      if (phase === "play" && !winner && !current.isBot) botPlace(); // timeout = auto random
    },
    phase === "play" && !winner && !draw,
    turn,
  );

  const botPlace = () => {
    const me = current.id;
    const foe = enemy.id;
    const empty = board.map((c, i) => (c === null ? i : -1)).filter((i) => i >= 0);
    if (empty.length === 0) return;
    // 1) win if possible 2) block 3) center-ish
    const tryPlace = (id: string) => empty.find((i) => { const b = [...board]; b[i] = id; return checkWin(b, id); });
    let idx = tryPlace(me) ?? tryPlace(foe);
    if (idx === undefined) {
      const scored = [...empty].sort((a, b) => {
        const da = Math.abs((a % SIZE) - 2) + Math.abs(Math.floor(a / SIZE) - 2);
        const db = Math.abs((b % SIZE) - 2) + Math.abs(Math.floor(b / SIZE) - 2);
        return da - db;
      });
      idx = scored[Math.floor(Math.random() * Math.min(3, scored.length))];
    }
    place(idx);
  };

  useEffect(() => {
    if (phase !== "play" || winner || draw) return;
    if (current.isBot) {
      const t = window.setTimeout(botPlace, 900);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, turn, winner, draw, placementsLeft]);

  const place = (idx: number) => {
    if (board[idx] !== null || winner || draw) return;
    const next = [...board];
    next[idx] = current.id;
    setBoard(next);
    setHitCell(idx);
    window.setTimeout(() => setHitCell(null), 450);
    sfx.hit();
    float(charById(current.charId).emoji, 20 + Math.random() * 60, 40 + Math.random() * 20);

    if (checkWin(next, current.id)) {
      finish(current, enemy, next);
      return;
    }
    if (next.every((c) => c !== null)) {
      setDraw(true);
      announce("🤝 DRAW!", "Nobody connects five. Cowards.", "#ffd23f");
      window.setTimeout(() => {
        if (!doneRef.current) { doneRef.current = true; onFinished([]); }
      }, 1800);
      return;
    }
    const remaining = placementsLeft - 1;
    if (remaining > 0) {
      setPlacementsLeft(remaining);
      return;
    }
    endTurn(next);
  };

  const endTurn = (b: Cell[]) => {
    setPlacementsLeft(1);
    const nt = 1 - turn;
    if (skipNext[nt]) {
      setSkipNext((s) => (nt === 0 ? [false, s[1]] : [s[0], false]));
      announce(`🧊 ${pair[nt].name} IS FROZEN!`, "Turn skipped!", "#23e5ff");
      return; // same player goes again
    }
    setTurn(nt);
    void b;
  };

  const onCell = (idx: number) => {
    if (phase !== "play" || winner || draw || current.isBot) return;
    if (powerArmed === "bomb" || powerArmed === "steal") {
      usePowerOn(idx);
      return;
    }
    place(idx);
  };

  const usePowerOn = (idx: number) => {
    const owner = board[idx];
    if (powerArmed === "bomb" && owner === enemy.id) {
      const next = [...board];
      next[idx] = null;
      setBoard(next);
      sfx.hit();
      float("💥", 50, 50);
      announce("💣 TILE DESTROYED!", `${current.name} blew up a tile`, "#ff8a3d");
    } else if (powerArmed === "steal" && owner === enemy.id) {
      const next = [...board];
      next[idx] = current.id;
      setBoard(next);
      sfx.coin();
      float("🧲", 50, 50);
      announce("🧲 TILE STOLEN!", `${current.name} flipped a tile`, "#9b5cff");
      if (checkWin(next, current.id)) {
        setPowerArmed(null);
        finish(current, enemy, next);
        return;
      }
    } else {
      sfx.buzz();
      setPowerArmed(null);
      return;
    }
    setPowerArmed(null);
    setPowerUsed((u) => (turn === 0 ? [true, u[1]] : [u[0], true]));
  };

  const armPower = () => {
    const pid = power[turn];
    if (!pid || powerUsed[turn] || winner) return;
    if (pid === "double") {
      setPlacementsLeft(2);
      setPowerUsed((u) => (turn === 0 ? [true, u[1]] : [u[0], true]));
      announce("⚡ DOUBLE TURN!", `${current.name} places two tiles`, "#ffd23f");
      sfx.coin();
    } else if (pid === "freeze") {
      setSkipNext((s) => (turn === 0 ? [s[0], true] : [true, s[1]]));
      setPowerUsed((u) => (turn === 0 ? [true, u[1]] : [u[0], true]));
      announce("🧊 ENEMY FROZEN!", `${enemy.name} will skip a turn`, "#23e5ff");
      sfx.coin();
    } else {
      setPowerArmed(pid);
      sfx.click();
    }
  };

  const finish = (w: Player, l: Player, b: Cell[]) => {
    setWinner(w);
    const gain = 120 + bet;
    const loss = 40 + bet;
    addPoints(w.id, gain);
    addPoints(l.id, -loss);
    sfx.tada();
    announce(`🏆 ${w.name.toUpperCase()} WINS!`, `+${gain} pts · ${l.name} −${loss}`, charById(w.charId).color);
    float("🏆");
    void b;
    window.setTimeout(() => {
      if (!doneRef.current) { doneRef.current = true; onFinished([w.id]); }
    }, 2200);
  };

  // header
  if (phase === "bet") {
    return (
      <div className="anim-pop flex w-full max-w-md flex-col items-center gap-5 text-center">
        <p className="font-display text-sm tracking-[0.3em] text-[#23e5ff]">XO ARENA · 5×5 · CONNECT FIVE</p>
        <div className="flex items-center gap-4">
          <CharSprite charId={p1.charId} size={80} anim="dance" />
          <span className="font-display text-4xl text-[#ff3d81]">VS</span>
          <CharSprite charId={p2.charId} size={80} anim="angry" />
        </div>
        <p className="font-display text-xl text-white">{p1.name} vs {p2.name}</p>
        <BetPicker max={Math.max(0, Math.min(p1.score, p2.score))} value={bet} onChange={setBet} />
        <button type="button" className="btn btn-cyan rounded-full px-10 py-4 text-2xl" onClick={() => { setPhase("play"); sfx.spin(); announce("⚔️ FIGHT FOR THE GRID!", `${p1.name} goes first`, "#23e5ff"); }}>
          START DUEL ⚔️
        </button>
        {alive.length > 2 && <p className="text-xs font-bold text-[#8d7bb5]">Others watch and judge. Mostly judge.</p>}
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-4">
      {/* Duel header */}
      <div className="flex w-full items-center justify-between gap-2">
        {[0, 1].map((i) => {
          const p = pair[i];
          const active = turn === i && !winner && !draw;
          return (
            <div key={p.id} className={`tick flex items-center gap-2 rounded-2xl px-3 py-2 ${active ? "bg-[#23e5ff] text-[#170a2e]" : "bg-[#241245]"}`}>
              <CharSprite charId={p.charId} size={40} anim={active ? "dance" : winner?.id === p.id ? "dance" : winner ? "angry" : "idle"} />
              <div>
                <p className={`font-display text-sm ${active ? "text-[#170a2e]" : "text-white"}`}>{p.name}</p>
                <p className={`font-display text-[10px] ${active ? "text-[#0b93ab]" : "text-[#b8ff29]"}`}>{p.score} pts</p>
              </div>
              {active && !winner && <span className="anim-blink font-display text-xs">YOUR TURN</span>}
            </div>
          );
        })}
      </div>

      {!winner && !draw && <TimerBar seconds={left} total={settings.timer} />}

      {/* Board */}
      <div className="relative rounded-3xl border-4 border-[#341a5e] bg-[#12081f] p-3 shadow-[0_0_60px_rgba(35,229,255,0.15)]">
        <div className="grid grid-cols-5 gap-2">
          {board.map((cell, i) => {
            const c = cell ? charById(cell) : null;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onCell(i)}
                className={`flex h-14 w-14 items-center justify-center rounded-xl border-2 text-3xl transition sm:h-16 sm:w-16 ${
                  hitCell === i ? "anim-hit" : ""
                } ${cell ? "" : "hover:border-[#23e5ff] hover:bg-[#23e5ff]/10"} ${
                  powerArmed && cell === enemy.id ? "border-[#ff4d4d] bg-[#ff4d4d]/15" : "border-[#241245]"
                }`}
                style={cell ? { background: `${c?.color}22`, borderColor: c?.color } : undefined}
                aria-label={`Cell ${i + 1}`}
              >
                {c && <span className={winner === null ? "anim-pop" : ""}>{c.emoji}</span>}
              </button>
            );
          })}
        </div>
        {winner && (
          <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-[#170a2e]/70 backdrop-blur-[2px]">
            <div className="anim-stamp text-center">
              <p className="text-6xl">🏆</p>
              <p className="font-display text-4xl text-[#b8ff29]">{winner.name} WINS!</p>
            </div>
          </div>
        )}
      </div>

      {/* Power-up */}
      {settings.powerUps && power[turn] && !powerUsed[turn] && !winner && !draw && !current.isBot && (
        <button type="button" onClick={armPower} className="btn btn-violet anim-float rounded-full px-5 py-2.5 text-base">
          {POWERS[power[turn]!].emoji} USE {POWERS[power[turn]!].name} — {POWERS[power[turn]!].desc}
        </button>
      )}
      {powerArmed && (
        <p className="font-display anim-blink text-sm text-[#ffd23f]">
          👆 Tap one of {enemy.name}'s tiles to use {POWERS[powerArmed].name}!
        </p>
      )}
      {current.isBot && !winner && !draw && (
        <p className="font-display anim-blink text-sm text-[#23e5ff]">🤖 {current.name} is plotting…</p>
      )}
      {draw && (
        <div className="anim-stamp text-center">
          <p className="text-5xl">🤝</p>
          <p className="font-display text-3xl text-[#ffd23f]">DRAW!</p>
        </div>
      )}
    </div>
  );
}
