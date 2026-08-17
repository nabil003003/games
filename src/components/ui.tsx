import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { charById } from "../data/characters";
import { EMOTES, streakLabel, useParty, type Player } from "../store";
import { sfx } from "../lib/sound";

/* ————— Character sprite ————— */

export function CharSprite({
  charId,
  size = 64,
  anim = "idle",
  ring,
  className = "",
}: {
  charId: string;
  size?: number;
  anim?: "idle" | "dance" | "angry" | "dead" | "none";
  ring?: string;
  className?: string;
}) {
  const c = charById(charId);
  const animClass =
    anim === "dance" ? "char-dance" : anim === "angry" ? "char-angry" : anim === "dead" ? "char-dead" : anim === "idle" ? "char-idle" : "";
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 32% 28%, ${c.color}44, ${c.color}15 70%), var(--ink3)`,
        border: `3px solid ${ring ?? c.color}`,
        boxShadow: `0 6px 0 rgba(9,3,20,0.5), 0 0 ${ring ? 22 : 12}px ${ring ?? c.color}55`,
      }}
    >
      <span className={animClass} style={{ fontSize: size * 0.55, lineHeight: 1 }}>
        {c.emoji}
      </span>
      <span className="char-shadow" />
    </div>
  );
}

/* ————— Countdown hook + bar ————— */

export function useCountdown(seconds: number, onEnd: () => void, running: boolean, resetToken?: unknown) {
  const [left, setLeft] = useState(seconds);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  useEffect(() => {
    setLeft(seconds);
  }, [seconds, running, resetToken]);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          window.clearInterval(t);
          endRef.current();
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, seconds, resetToken]);
  return left;
}

export function TimerBar({ seconds, total, danger = false }: { seconds: number; total: number; danger?: boolean }) {
  const pct = Math.max(0, Math.min(100, (seconds / total) * 100));
  return (
    <div className="h-4 w-full overflow-hidden rounded-full border-2 border-black/50 bg-black/40">
      <div
        className={`barber h-full rounded-full transition-all duration-1000 ease-linear ${
          danger || seconds <= 5 ? "bg-[#ff4d4d]" : "bg-[#b8ff29]"
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/* ————— Phone handoff ————— */

export function Handoff({ player, title, sub, onReady }: { player: Player; title: string; sub?: string; onReady: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 text-center">
      <p className="font-display anim-punch text-sm tracking-[0.3em] text-[#ffd23f]">{title}</p>
      <div className="anim-pop">
        <CharSprite charId={player.charId} size={130} anim="dance" />
      </div>
      <h2 className="font-display text-4xl text-white sm:text-5xl">
        {player.name}
        <span className="text-[#23e5ff]">, you're up!</span>
      </h2>
      {sub && <p className="max-w-sm font-semibold text-[#c9b8e8]">{sub}</p>}
      <button type="button" className="btn btn-candy rounded-full px-10 py-4 text-2xl" onClick={() => { sfx.pop(); onReady(); }}>
        TAP WHEN READY 👀
      </button>
      <p className="text-xs font-bold text-[#8d7bb5]">No peeking, {player.name}. We see everything. 👀</p>
    </div>
  );
}

/* ————— Scoreboard ————— */

export function ScoreStrip({ players, activeId, showScore = true }: { players: Player[]; activeId?: string; showScore?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {players.map((p) => {
        const active = p.id === activeId;
        return (
          <div
            key={p.id}
            className={`tick relative flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-all ${
              !p.alive ? "opacity-40 grayscale" : ""
            } ${active ? "scale-105 bg-[#ffd23f] text-[#170a2e]" : "bg-[#241245] text-[#fff3e4]"}`}
            style={active ? { borderColor: "#ffd23f" } : undefined}
          >
            <CharSprite charId={p.charId} size={30} anim={active ? "dance" : "idle"} />
            <span className="font-display text-xs">{p.name}</span>
            {showScore && <span className={`font-display text-xs ${active ? "text-[#b3134f]" : "text-[#b8ff29]"}`}>{p.score}</span>}
            {p.streak >= 3 && p.alive && (
              <span className="absolute -right-1.5 -top-2 text-sm" title={streakLabel(p.streak)}>🔥</span>
            )}
            {!p.alive && <span className="absolute -right-1.5 -top-2 text-sm">💀</span>}
          </div>
        );
      })}
    </div>
  );
}

/* ————— Reactions ————— */

export function ReactionDock({ disabled, who }: { disabled?: boolean; who?: string }) {
  const { float } = useParty();
  return (
    <div className="pointer-events-auto flex items-center gap-1.5">
      {who && <span className="font-display mr-1 text-[10px] tracking-wider text-[#8d7bb5]">{who}:</span>}
      {EMOTES.slice(0, 8).map((e) => (
        <button
          key={e}
          type="button"
          disabled={disabled}
          onClick={() => {
            float(e);
            sfx.click();
          }}
          className="chip px-2 py-1 text-lg transition hover:scale-125 hover:-rotate-6 active:scale-95 disabled:opacity-30"
        >
          {e}
        </button>
      ))}
    </div>
  );
}

/* ————— Spectators ————— */

export function SpectatorStrip({ players }: { players: Player[] }) {
  const dead = players.filter((p) => !p.alive);
  if (dead.length === 0) return null;
  return (
    <div className="flex items-center gap-2">
      <span className="font-display text-[10px] tracking-widest text-[#8d7bb5]">SPECTATORS</span>
      {dead.map((p) => (
        <div key={p.id} className="relative">
          <CharSprite charId={p.charId} size={34} anim="dead" />
          <span className="absolute -bottom-1 -right-1 text-xs">👻</span>
        </div>
      ))}
    </div>
  );
}

/* ————— Bet picker ————— */

export function BetPicker({ max, value, onChange }: { max: number; value: number; onChange: (v: number) => void }) {
  const opts = [0, 100, 250, 500].filter((o) => o <= max || o === 0);
  return (
    <div className="flex items-center gap-2">
      <span className="font-display text-xs text-[#ffd23f]">BET 🪙</span>
      {opts.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => {
            sfx.coin();
            onChange(o);
          }}
          className={`tick rounded-full px-3 py-1 font-display text-sm transition ${
            value === o ? "bg-[#ffd23f] text-[#170a2e]" : "bg-[#241245] text-[#fff3e4] hover:bg-[#341a5e]"
          }`}
        >
          {o === 0 ? "NONE" : o}
        </button>
      ))}
      {value > 0 && <span className="font-display text-xs text-[#ff8a3d]">win +{value} / lose −{value}</span>}
    </div>
  );
}

/* ————— Podium ————— */

export function Podium({ results }: { results: { name: string; charId: string; points: number; isYou?: boolean }[] }) {
  const order = [1, 0, 2];
  const heights = [110, 150, 85];
  const medals = ["🥈", "🥇", "🥉"];
  return (
    <div className="flex items-end justify-center gap-3">
      {order.map((idx) => {
        const r = results[idx];
        if (!r) return null;
        const rank = idx === 0 ? 1 : idx === 1 ? 2 : 3;
        return (
          <div key={r.name + idx} className="flex w-24 flex-col items-center sm:w-28">
            <CharSprite charId={r.charId} size={idx === 0 ? 84 : 64} anim={idx === 0 ? "dance" : "idle"} />
            <span className="font-display mt-1 max-w-full truncate text-sm text-white">{r.name}</span>
            <span className="text-xs font-bold text-[#b8ff29]">{r.points} pts</span>
            <div
              className="tick mt-1 flex w-full flex-col items-center justify-start rounded-t-2xl pt-2"
              style={{
                height: heights[idx],
                background: rank === 1 ? "#ffd23f" : rank === 2 ? "#c9d1e3" : "#c89b6d",
                color: "#170a2e",
                borderBottom: "none",
              }}
            >
              <span className="text-2xl">{medals[idx]}</span>
              <span className="font-display text-3xl">{rank}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ————— Confetti ————— */

const CONFETTI_COLORS = ["#ff3d81", "#ffd23f", "#b8ff29", "#23e5ff", "#9b5cff", "#ff8a3d"];

export function ConfettiRain({ count = 60 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37 + 11) % 100,
        delay: -((i * 0.47) % 5),
        dur: 3.4 + ((i * 1.13) % 3),
        size: 6 + ((i * 3) % 8),
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: i % 3 === 0,
        spin: ((i * 97) % 720) - 360,
      })),
    [count],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[75]" aria-hidden="true">
      {pieces.map((c, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.round ? c.size : c.size * 1.7,
            backgroundColor: c.color,
            borderRadius: c.round ? "50%" : 3,
            ["--dur" as string]: `${c.dur}s`,
            ["--delay" as string]: `${c.delay}s`,
            ["--spin" as string]: `${c.spin}deg`,
          }}
        />
      ))}
    </div>
  );
}

/* ————— Section heading ————— */

export function SectionTitle({ children, emoji }: { children: ReactNode; emoji?: string }) {
  return (
    <h3 className="font-display flex items-center gap-2 text-lg text-[#fff3e4]">
      {emoji && <span>{emoji}</span>}
      <span>{children}</span>
      <span className="h-[3px] flex-1 rounded bg-gradient-to-r from-[#341a5e] to-transparent" />
    </h3>
  );
}

/* ————— Floating FX background emojis ————— */

const BG_EMOJIS = ["🎉", "🎈", "⭐", "🍕", "🐔", "💥", "🎲", "🏆", "😂", "🔥"];

export function FloatingBackdrop() {
  const items = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: (i * 61 + 9) % 100,
        top: (i * 37 + 13) % 100,
        delay: (i * 0.7) % 4,
        size: 18 + ((i * 13) % 22),
        emoji: BG_EMOJIS[i % BG_EMOJIS.length],
      })),
    [],
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className="anim-sway absolute opacity-[0.13]"
          style={{ left: `${it.left}%`, top: `${it.top}%`, fontSize: it.size, animationDelay: `${it.delay}s` }}
        >
          {it.emoji}
        </span>
      ))}
    </div>
  );
}
