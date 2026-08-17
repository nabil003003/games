import { useParty } from "../store";
import { charById } from "../data/characters";
import { CharSprite, ConfettiRain, Podium } from "../components/ui";
import { sfx } from "../lib/sound";

export default function Results() {
  const { results, goHub, goRoom, startNight, settings } = useParty();
  const king = results[0];

  return (
    <div className="relative z-10 mx-auto max-w-4xl px-4 pb-16 pt-8">
      <ConfettiRain count={70} />

      <p className="anim-pop font-display text-center text-sm tracking-[0.3em] text-[#ffd23f]">🥁 THE NIGHT IS OVER 🥁</p>

      {/* Party King */}
      {king && (
        <div className="anim-stamp mt-3 text-center">
          <div className="relative inline-block">
            <span className="absolute -top-9 left-1/2 -translate-x-1/2 text-4xl anim-float">👑</span>
            <CharSprite charId={king.charId} size={120} anim="dance" ring="#ffd23f" />
          </div>
          <h1 className="font-display mt-2 text-5xl text-[#ffd23f] drop-shadow-[0_5px_0_rgba(199,154,0,0.8)] sm:text-7xl">
            PARTY KING
          </h1>
          <p className="font-display text-2xl text-white">{king.name} · {king.points} PTS</p>
        </div>
      )}

      {/* Podium */}
      <div className="mt-8">
        <Podium results={results.slice(0, 3).map((r) => ({ name: r.name, charId: r.charId, points: r.points }))} />
      </div>

      {/* Breakdown */}
      <div className="mt-8 grid gap-3">
        {results.map((r, i) => {
          const c = charById(r.charId);
          return (
            <div
              key={r.playerId}
              className={`anim-pop card flex flex-wrap items-center gap-3 p-3.5 ${i === 0 ? "border-[#ffd23f]" : ""}`}
              style={{ animationDelay: `${i * 0.08}s`, transform: `rotate(${i % 2 === 0 ? -0.4 : 0.4}deg)` }}
            >
              <span className="font-display w-6 text-center text-lg text-[#8d7bb5]">{i + 1}</span>
              <CharSprite charId={r.charId} size={52} anim={i === 0 ? "dance" : "idle"} />
              <div className="min-w-0 flex-1">
                <p className="font-display truncate text-lg text-white">
                  {r.name}
                  {r.streak >= 3 && <span className="ml-2 text-sm">🔥×{r.streak}</span>}
                </p>
                <p className="text-[11px] font-bold text-[#8d7bb5]">
                  LVL {r.level} {c.name} · <span style={{ color: r.tierColor }}>{r.tier}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="chip font-display px-2.5 py-1 text-xs text-[#b8ff29]">{r.points} pts</span>
                <span className="chip font-display px-2.5 py-1 text-xs text-[#9b5cff]">+{r.xp} XP</span>
                <span className="chip font-display px-2.5 py-1 text-xs text-[#ffd23f]">+{r.coins} 🪙</span>
                {r.ratingDelta !== 0 && (
                  <span className={`chip font-display px-2.5 py-1 text-xs ${r.ratingDelta > 0 ? "text-[#23e5ff]" : "text-[#ff4d4d]"}`}>
                    {r.ratingDelta > 0 ? "▲" : "▼"} {Math.abs(r.ratingDelta)}
                  </span>
                )}
              </div>
              {r.levelUp && (
                <span className="anim-blink font-display rounded-full bg-[#b8ff29] px-3 py-1 text-xs text-[#170a2e]">⬆️ LEVEL UP!</span>
              )}
              {r.unlockedChars.length > 0 && (
                <span className="font-display rounded-full bg-[#9b5cff] px-3 py-1 text-xs text-white">
                  🔓 {r.unlockedChars.map((id) => charById(id).emoji).join(" ")} unlocked!
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-6 text-center text-xs font-bold text-[#8d7bb5]">
        {settings.ranked ? "🪜 Ranked night — ratings updated!" : "Tip: turn on RANKED in the lobby to climb the ladder."}
      </p>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          className="btn btn-candy rounded-full px-8 py-4 text-2xl"
          onClick={() => {
            sfx.spin();
            startNight();
          }}
        >
          🔥 REMATCH!
        </button>
        <button type="button" className="btn btn-violet rounded-full px-8 py-4 text-xl" onClick={goRoom}>
          🎛️ CHANGE SETTINGS
        </button>
        <button type="button" className="btn btn-dark rounded-full px-8 py-4 text-xl" onClick={goHub}>
          🏠 BACK TO HUB
        </button>
      </div>
    </div>
  );
}
