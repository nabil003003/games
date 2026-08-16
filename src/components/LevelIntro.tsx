import type { LevelDef } from "../data/questions";

interface Props {
  level: number; // 0-indexé
  def: LevelDef;
  onSkip: () => void;
}

export default function LevelIntro({ level, def, onSkip }: Props) {
  const isFinal = level === 4;

  return (
    <div
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[#26051a]/90 px-6 text-center backdrop-blur-[3px]"
      onClick={onSkip}
      role="button"
      aria-label="Passer l'introduction du niveau"
    >
      {isFinal && (
        <div className="warning-stripes absolute inset-x-0 top-0 h-5 opacity-90" aria-hidden="true" />
      )}
      {isFinal && (
        <div className="warning-stripes absolute inset-x-0 bottom-0 h-5 opacity-90" aria-hidden="true" />
      )}

      <div className="anim-stamp">
        <p className="font-display text-xl tracking-[0.3em] text-[#ffd23f] sm:text-2xl">
          {isFinal ? "⚠️ NIVEAU FINAL ⚠️" : `NIVEAU ${level + 1} / 5`}
        </p>
        <h2
          className="font-display mt-3 text-5xl leading-none sm:text-7xl"
          style={{ color: def.color, textShadow: "0 6px 0 rgba(0,0,0,0.35)" }}
        >
          {isFinal ? "QUITTE OU DOUBLE" : def.name.toUpperCase()}
        </h2>
        <p className="mt-4 text-4xl sm:text-5xl">{isFinal ? "💥" : def.emoji}</p>
        <p className="mx-auto mt-3 max-w-sm text-base font-bold text-[#ffe9d6] sm:text-lg">
          {def.tagline}
        </p>
      </div>

      {isFinal && (
        <p className="anim-wiggle font-display mt-8 text-sm tracking-widest text-[#ff5d5d]">
          RÉACTIONS SPÉCIALES ACTIVÉES… ÂMES SENSIBLES, ACCROCHEZ-VOUS 🔥
        </p>
      )}

      <p className="mt-10 animate-pulse text-xs font-bold tracking-[0.25em] text-[#ff7eb6]">
        TOUCHE POUR COMMENCER
      </p>
    </div>
  );
}
