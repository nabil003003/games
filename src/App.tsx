import { useEffect, useState } from "react";
import AmbientBackground, { type Mood } from "./components/AmbientBackground";
import Ticker from "./components/Ticker";
import HomeScreen from "./components/HomeScreen";
import StartScreen from "./components/StartScreen";
import CreateScreen from "./components/CreateScreen";
import InviteScreen from "./components/InviteScreen";
import GameScreen, { type Answer, type LevelInfo } from "./components/GameScreen";
import ResultScreen from "./components/ResultScreen";
import { QUESTIONS, buildCustomQuestions, type GameSession } from "./data/questions";
import { decodeInvite, type InvitePayload } from "./lib/invite";
import { sfx, setMuted, isMuted } from "./lib/sound";

type Screen = "home" | "create" | "invite" | "classic" | "handoff" | "game" | "result";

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
          {answerer}, you're up!
        </h2>
        <p className="mt-4 text-base font-bold text-[#6b3a55]">
          {asker} officially crowned you star of the game. Answer with your heart…
          <br />
          <span className="text-[#ff2e63]">and a little bad faith if needed 😌</span>
        </p>
        <p className="mt-3 rounded-xl bg-[#ffe9d6] px-3 py-2 text-sm font-bold text-[#8a5a74]">
          🤫 {asker}: whispering answers is strictly forbidden
        </p>
        <button
          type="button"
          onClick={onReady}
          className="btn-3d btn-start font-display mt-7 w-full rounded-full px-8 py-4 text-2xl"
        >
          I'M READY 💪
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [session, setSession] = useState<GameSession | null>(null);
  const [result, setResult] = useState<{ answers: Answer[]; dodges: number } | null>(null);
  const [level, setLevel] = useState<LevelInfo>({ index: 0, total: 5 });
  const [runId, setRunId] = useState(0);
  const [muted, setMutedState] = useState(isMuted());
  const [invite, setInvite] = useState<InvitePayload | null>(null);
  const [brokenLink, setBrokenLink] = useState(false);

  // Parse invite link on load (?i=CODE)
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("i");
    if (!code) return;
    const payload = decodeInvite(code);
    if (payload) {
      setInvite(payload);
      setScreen("invite");
    } else {
      setBrokenLink(true);
    }
  }, []);

  const clearInviteParam = () => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("i")) {
        url.searchParams.delete("i");
        window.history.replaceState({}, "", url.toString());
      }
    } catch {
      /* ignore */
    }
  };

  const goHome = () => {
    clearInviteParam();
    setInvite(null);
    setSession(null);
    setResult(null);
    setLevel({ index: 0, total: 5 });
    setScreen("home");
  };

  const startClassic = (asker: string, answerer: string) => {
    setSession({ asker, answerer, questions: QUESTIONS, custom: false });
    setRunId((r) => r + 1);
    setScreen("handoff");
  };

  const acceptInvite = (answererName: string) => {
    if (!invite) return;
    setSession({
      asker: invite.a,
      answerer: answererName,
      questions: buildCustomQuestions(invite.q),
      custom: true,
    });
    setRunId((r) => r + 1);
    setScreen("handoff");
  };

  const mood: Mood =
    screen === "result"
      ? "party"
      : screen === "game" && level.index === level.total - 1
        ? "spicy"
        : "sweet";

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

      {screen === "home" && (
        <>
          {brokenLink && (
            <p className="font-display fixed left-1/2 top-20 z-50 w-max max-w-[92vw] -translate-x-1/2 rotate-[-1.5deg] rounded-xl border-2 border-[#b8123f] bg-[#ff2e63] px-4 py-2 text-sm text-white shadow-[4px_4px_0_rgba(184,18,63,0.6)]">
              💔 That invite link looks broken — start a fresh game below!
            </p>
          )}
          <HomeScreen
            onCreate={() => setScreen("create")}
            onClassic={() => setScreen("classic")}
          />
        </>
      )}

      {screen === "classic" && (
        <StartScreen onStart={startClassic} onBack={goHome} />
      )}

      {screen === "create" && (
        <CreateScreen
          onBack={goHome}
          onPlayNow={(s) => {
            setSession(s);
            setRunId((r) => r + 1);
            setScreen("handoff");
          }}
        />
      )}

      {screen === "invite" && invite && (
        <InviteScreen payload={invite} onAccept={acceptInvite} onHome={goHome} />
      )}

      {screen === "handoff" && session && (
        <HandoffScreen
          answerer={session.answerer}
          asker={session.asker}
          onReady={() => {
            sfx.pop();
            setScreen("game");
          }}
        />
      )}

      {screen === "game" && session && (
        <GameScreen
          key={runId}
          questions={session.questions}
          custom={session.custom}
          partner={session.asker}
          answerer={session.answerer}
          onLevel={setLevel}
          onFinish={(answers, dodges) => {
            setResult({ answers, dodges });
            setScreen("result");
          }}
          onRestart={goHome}
        />
      )}

      {screen === "result" && result && session && (
        <ResultScreen
          answers={result.answers}
          dodges={result.dodges}
          asker={session.asker}
          answerer={session.answerer}
          questions={session.questions}
          custom={session.custom}
          onReplay={() => {
            setRunId((r) => r + 1);
            setScreen("handoff");
          }}
          onHome={goHome}
        />
      )}

      {/* Sound toggle */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Turn sound on" : "Mute sound"}
        className="fixed bottom-4 right-4 z-[90] flex h-11 w-11 items-center justify-center rounded-full border-3 border-[#26051a] bg-[#fff3e4] text-[#3f0a26] shadow-[3px_3px_0_rgba(38,5,26,0.5)] transition hover:scale-110 active:scale-95"
        style={{ borderWidth: 3 }}
      >
        <SpeakerIcon muted={muted} />
      </button>
    </div>
  );
}
