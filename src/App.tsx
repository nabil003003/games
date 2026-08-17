import { useRef } from "react";
import {
  PartyProvider,
  useParty,
  MODES,
  type ModeId,
} from "./store";
import { isMuted, setMuted, sfx } from "./lib/sound";
import { useState } from "react";
import Hub from "./screens/Hub";
import LobbyRoom from "./screens/LobbyRoom";
import Results from "./screens/Results";
import TruthOrDare from "./games/TruthOrDare";
import Imposter from "./games/Imposter";
import XOArena from "./games/XOArena";
import MiniRush from "./games/MiniRush";
import FightNight from "./games/FightNight";
import MostLikely from "./games/MostLikely";
import { ReactionDock, ScoreStrip, SpectatorStrip, FloatingBackdrop } from "./components/ui";

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none" />
      {muted ? (
        <>
          <line x1="16" y1="9" x2="22" y2="15" />
          <line x1="22" y1="9" x2="16" y2="15" />
        </>
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 6a9 9 0 0 1 0 12" />
        </>
      )}
    </svg>
  );
}

function ChaosTicker() {
  const items = ["🎉 PARTY CHAOS", ...MODES.map((m) => `${m.emoji} ${m.name.toUpperCase()}`), "👑 BECOME THE PARTY KING", "🔥 STREAKS PAY EXTRA"];
  return (
    <div className="relative z-30 -rotate-[0.4deg] overflow-hidden border-y-4 border-[#12081f] bg-[#ff3d81] py-1.5 shadow-[0_6px_0_rgba(9,3,20,0.5)]">
      <div className="ticker-track">
        {[0, 1].map((h) => (
          <div key={h} className="flex shrink-0 items-center">
            {items.map((it, i) => (
              <span key={`${h}-${i}`} className="font-display mx-5 whitespace-nowrap text-sm tracking-wide text-white">
                {it} <span className="ml-8 text-[#ffd23f]">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function GameHost() {
  const { night, players, nextRound, endNight, awardRound, announce, floaters, announceMsg } = useParty();
  const playersRef = useRef(players);
  playersRef.current = players;
  const advancing = useRef(false);

  if (!night) return null;
  const modeId: ModeId = night.sequence[Math.min(night.round, night.sequence.length - 1)];
  const mode = MODES.find((m) => m.id === modeId)!;

  const handleFinished = (winners: string[]) => {
    if (advancing.current) return;
    advancing.current = true;
    awardRound(winners);
    window.setTimeout(() => {
      advancing.current = false;
      const alive = playersRef.current.filter((p) => p.alive);
      const isLast = night.round + 1 >= night.sequence.length;
      if (isLast || alive.length < 2) {
        if (alive.length < 2 && !isLast) announce("💀 LAST ONE STANDING!", "Not enough fighters left…", "#ff4d4d");
        window.setTimeout(endNight, alive.length < 2 && !isLast ? 1200 : 200);
      } else {
        nextRound();
      }
    }, 700);
  };

  const key = `${night.round}-${modeId}`;

  return (
    <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-44px)] w-full max-w-5xl flex-col px-4 pb-8 pt-5">
      <FloatingBackdrop />

      {/* Round header */}
      <header className="relative flex flex-wrap items-center justify-between gap-2">
        <span className="font-display tick rounded-full px-4 py-1.5 text-sm text-[#170a2e]" style={{ backgroundColor: mode.color }}>
          {mode.emoji} {mode.name.toUpperCase()}
        </span>
        <span className="font-display text-sm tracking-widest text-[#8d7bb5]">
          ROUND {night.round + 1} / {night.sequence.length}
        </span>
      </header>

      <div className="relative mt-3">
        <ScoreStrip players={players} />
      </div>

      {/* The game itself */}
      <main className="relative flex flex-1 flex-col items-center justify-center py-6">
        {modeId === "truth" && <TruthOrDare key={key} onFinished={handleFinished} />}
        {modeId === "imposter" && <Imposter key={key} onFinished={handleFinished} />}
        {modeId === "xo" && <XOArena key={key} onFinished={handleFinished} />}
        {modeId === "rush" && <MiniRush key={key} onFinished={handleFinished} />}
        {modeId === "fight" && <FightNight key={key} onFinished={handleFinished} />}
        {modeId === "mlt" && <MostLikely key={key} onFinished={handleFinished} />}
      </main>

      {/* Bottom bar: spectators + reactions */}
      <footer className="relative flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#341a5e] bg-[#12081f]/80 px-4 py-2.5">
        <SpectatorStrip players={players} />
        <ReactionDock who="REACT" />
      </footer>

      {/* FX overlays */}
      {floaters.map((f) => (
        <span key={f.id} className="floater text-4xl" style={{ left: `${f.x}%`, top: `${f.y}%` }}>
          {f.emoji}
        </span>
      ))}
      {announceMsg && (
        <div className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center px-4">
          <div className="anim-stamp text-center">
            <p
              className="font-display text-5xl leading-tight sm:text-7xl"
              style={{ color: announceMsg.color ?? "#fff3e4", textShadow: "0 6px 0 rgba(9,3,20,0.8), 0 0 50px rgba(0,0,0,0.5)" }}
            >
              {announceMsg.title}
            </p>
            {announceMsg.sub && (
              <p className="font-display mt-2 text-lg text-[#fff3e4] drop-shadow-[0_3px_0_rgba(9,3,20,0.8)] sm:text-2xl">{announceMsg.sub}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Shell() {
  const { screen, floaters, announceMsg } = useParty();
  const [muted, setMutedState] = useState(isMuted());

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
    if (!next) sfx.click();
  };

  return (
    <div className="arena-bg relative min-h-[100dvh] overflow-x-hidden">
      <div className="arena-grid pointer-events-none absolute inset-0" />
      {screen !== "game" && <ChaosTicker />}

      {screen === "hub" && <Hub />}
      {screen === "room" && <LobbyRoom />}
      {screen === "game" && <GameHost />}
      {screen === "results" && <Results />}

      {/* global fx for non-game screens */}
      {screen !== "game" &&
        floaters.map((f) => (
          <span key={f.id} className="floater text-4xl" style={{ left: `${f.x}%`, top: `${f.y}%` }}>
            {f.emoji}
          </span>
        ))}
      {screen !== "game" && announceMsg && (
        <div className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center px-4">
          <div className="anim-stamp text-center">
            <p
              className="font-display text-5xl leading-tight sm:text-7xl"
              style={{ color: announceMsg.color ?? "#fff3e4", textShadow: "0 6px 0 rgba(9,3,20,0.8)" }}
            >
              {announceMsg.title}
            </p>
            {announceMsg.sub && (
              <p className="font-display mt-2 text-lg text-[#fff3e4] drop-shadow-[0_3px_0_rgba(9,3,20,0.8)] sm:text-2xl">{announceMsg.sub}</p>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Turn sound on" : "Mute sound"}
        className="fixed bottom-4 right-4 z-[90] flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#12081f] bg-[#fff3e4] text-[#170a2e] shadow-[3px_3px_0_rgba(9,3,20,0.6)] transition hover:scale-110 active:scale-95"
      >
        <SpeakerIcon muted={muted} />
      </button>
    </div>
  );
}

export default function App() {
  return (
    <PartyProvider>
      <Shell />
    </PartyProvider>
  );
}
