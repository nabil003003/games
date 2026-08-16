import { useState } from "react";
import AmbientBackground, { type Mood } from "./components/AmbientBackground";
import Ticker from "./components/Ticker";
import StartScreen from "./components/StartScreen";
import GameScreen, { type Answer } from "./components/GameScreen";
import ResultScreen from "./components/ResultScreen";
import { sfx, setMuted, isMuted } from "./lib/sound";

type Screen = "start" | "handoff" | "game" | "result";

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

function HandoffScreen({ answerer, asker, onReady }: { answerer: string; asker: string; onReady: () => void }) {
  return (
    <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
      <div className="anim-pop sticker max-w-md rounded-[26px] px-8 py-10" style={{ transform: "rotate(1.2deg)" }}>
        <p className="anim-wiggle text-6xl" aria-hidden="true">📱</p>
        <h2 className="font-display mt-4 text-4xl leading-tight text-[#26051a] sm:text-5xl">
          {answerer}, c'est à toi !
        </h2>
        <p className="mt-4 text-base font-bold text-[#6b3a55]">
          {asker} t'a officiellement désigné·e comme star du jeu. Réponds avec ton cœur…
          <br />
          <span className="text-[#ff2e63]">et un peu de mauvaise foi si besoin 😌</span>
        </p>
        <p className="mt-3 rounded-xl bg-[#ffe9d6] px-3 py-2 text-sm font-bold text-[#8a5a74]">
          🤫 {asker} : interdiction formelle de souffler les réponses
        </p>
        <button
          type="button"
          onClick={onReady}
          className="btn-3d btn-start font-display mt-7 w-full rounded-full px-8 py-4 text-2xl"
        >
          JE SUIS PRÊT·E 💪
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [names, setNames] = useState({ asker: "Chéri·e", answerer: "Chéri·e" });
  const [result, setResult] = useState<{ answers: Answer[]; dodges: number } | null>(null);
  const [level, setLevel] = useState(0);
  const [runId, setRunId] = useState(0);
  const [muted, setMutedState] = useState(isMuted());

  const mood: Mood =
    screen === "result" ? "party" : screen === "game" && level === 4 ? "spicy" : "sweet";

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
    if (!next) sfx.click();
  };

  return (
    <div className={`app-bg mood-${mood} relative min-h-[100dvh] overflow-x-hidden`}>
      <AmbientBackground mood={mood} />

      {screen !== "game" && <Ticker />}

      {screen === "start" && (
        <StartScreen
          onStart={(asker, answerer) => {
            setNames({ asker, answerer });
            setRunId((r) => r + 1);
            setScreen("handoff");
          }}
        />
      )}

      {screen === "handoff" && (
        <HandoffScreen
          answerer={names.answerer}
          asker={names.asker}
          onReady={() => {
            sfx.pop();
            setScreen("game");
          }}
        />
      )}

      {screen === "game" && (
        <GameScreen
          key={runId}
          partner={names.asker}
          answerer={names.answerer}
          onLevel={setLevel}
          onFinish={(answers, dodges) => {
            setResult({ answers, dodges });
            setScreen("result");
          }}
          onRestart={() => setScreen("start")}
        />
      )}

      {screen === "result" && result && (
        <ResultScreen
          answers={result.answers}
          dodges={result.dodges}
          asker={names.asker}
          answerer={names.answerer}
          onReplay={() => {
            setRunId((r) => r + 1);
            setScreen("handoff");
          }}
        />
      )}

      {/* Bouton son */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Activer le son" : "Couper le son"}
        className="fixed bottom-4 right-4 z-[90] flex h-11 w-11 items-center justify-center rounded-full border-3 border-[#26051a] bg-[#fff3e4] text-[#3f0a26] shadow-[3px_3px_0_rgba(38,5,26,0.5)] transition hover:scale-110 active:scale-95"
        style={{ borderWidth: 3 }}
      >
        <SpeakerIcon muted={muted} />
      </button>
    </div>
  );
}
