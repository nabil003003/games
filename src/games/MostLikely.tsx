import { useEffect, useRef, useState } from "react";
import { useParty, type Player } from "../store";
import { MLT_QUESTIONS } from "../data/content";
import { charById } from "../data/characters";
import { CharSprite, Handoff } from "../components/ui";
import { sfx } from "../lib/sound";

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export default function MostLikely({ onFinished }: { onFinished: (winners: string[]) => void }) {
  const { players, addPoints, float, announce } = useParty();
  const alive = players.filter((p) => p.alive);
  const [question] = useState(() => pick(MLT_QUESTIONS));
  const [phase, setPhase] = useState<"vote" | "reveal">("vote");
  const [voteIdx, setVoteIdx] = useState(0);
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [revealStep, setRevealStep] = useState(0);
  const finished = useRef(false);

  const voter = alive[Math.min(voteIdx, alive.length - 1)];

  const castVote = (targetId: string) => {
    sfx.click();
    const next = { ...votes, [voter.id]: targetId };
    setVotes(next);
    setReady(false);
    if (voteIdx + 1 >= alive.length) {
      setPhase("reveal");
      sfx.spin();
      // reveal votes one by one
      alive.forEach((_, i) => {
        window.setTimeout(() => {
          setRevealStep(i + 1);
          sfx.pop();
        }, 800 + i * 650);
      });
      window.setTimeout(() => finalize(next), 1100 + alive.length * 650);
    } else {
      setVoteIdx((i) => i + 1);
    }
  };

  // bots vote automatically
  useEffect(() => {
    if (phase !== "vote" || !voter.isBot) return;
    const t = window.setTimeout(() => {
      const targets = alive.filter((p) => p.id !== voter.id);
      castVote(pick(targets).id);
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, voteIdx]);

  const finalize = (allVotes: Record<string, string>) => {
    if (finished.current) return;
    finished.current = true;
    // tally on targets
    const counts = new Map<string, number>();
    Object.values(allVotes).forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
    const max = Math.max(...counts.values());
    const majorityTargets = [...counts.entries()].filter(([, c]) => c === max).map(([t]) => t);
    const tied = majorityTargets.length > 1;
    // voters whose pick matches the (unique) majority get points
    const winners: string[] = [];
    if (!tied) {
      alive.forEach((p) => {
        if (allVotes[p.id] === majorityTargets[0]) {
          addPoints(p.id, 60);
          winners.push(p.id);
        }
      });
      addPoints(majorityTargets[0], 30);
      const target = alive.find((p) => p.id === majorityTargets[0]);
      announce("👑 " + (target?.name.toUpperCase() ?? "?"), `${max} votes agree. Mind readers get +60!`, charById(target?.charId ?? "chicken").color);
    } else {
      announce("🤯 SPLIT BRAINS!", "The group is divided. Nobody scores big.", "#9b5cff");
      alive.forEach((p) => addPoints(p.id, 10));
    }
    float("🗳️");
    sfx.tada();
    window.setTimeout(() => onFinished(winners), 2200);
  };

  const counts = new Map<string, number>();
  Object.values(votes).forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
  const maxCount = counts.size > 0 ? Math.max(...counts.values()) : 0;

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      <div className="card-cream anim-pop w-full p-6 text-center" style={{ transform: "rotate(0.7deg)" }}>
        <p className="font-display text-xs tracking-[0.3em] text-[#b3134f]">🗳️ MOST LIKELY TO…</p>
        <p className="font-display mt-2 text-2xl leading-snug text-[#170a2e] sm:text-3xl">{question}</p>
      </div>

      {phase === "vote" && (
        <>
          {voter.isBot ? (
            <p className="font-display anim-blink text-sm text-[#23e5ff]">🤖 {voter.name} is voting…</p>
          ) : (
            !ready && (
              <Handoff
                player={voter}
                title={`SECRET VOTE ${voteIdx + 1}/${alive.length}`}
                sub="Vote with your gut. No peer pressure. (Lots of peer pressure.)"
                onReady={() => setReady(true)}
              />
            )
          )}
          {ready && !voter.isBot && (
            <div className="anim-pop grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
              {alive.filter((p) => p.id !== voter.id).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => castVote(t.id)}
                  className="card flex flex-col items-center gap-2 p-4 transition hover:-translate-y-1 hover:border-[#b8ff29]"
                >
                  <CharSprite charId={t.charId} size={56} anim="idle" />
                  <span className="font-display text-sm text-white">{t.name}</span>
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-1.5">
            {alive.map((p, i) => (
              <span key={p.id} className={`h-2.5 w-2.5 rounded-full ${i < voteIdx ? "bg-[#b8ff29]" : i === voteIdx ? "bg-[#ffd23f]" : "bg-[#341a5e]"}`} />
            ))}
          </div>
        </>
      )}

      {phase === "reveal" && (
        <div className="w-full space-y-2.5">
          {alive.map((p, i) => {
            const target = alive.find((t) => t.id === votes[p.id]);
            const shown = i < revealStep;
            return (
              <div key={p.id} className={`flex items-center gap-3 rounded-2xl border-2 border-[#341a5e] bg-[#12081f] p-2.5 transition-all duration-500 ${shown ? "opacity-100" : "opacity-25"}`}>
                <CharSprite charId={p.charId} size={38} anim="none" />
                <span className="font-display flex-1 text-sm text-white">{p.name}</span>
                <span className="text-[#8d7bb5]">voted</span>
                {shown && target ? (
                  <>
                    <CharSprite charId={target.charId} size={38} anim={counts.get(target.id) === maxCount && maxCount > 1 ? "dance" : "none"} ring={counts.get(target.id) === maxCount && maxCount > 1 ? "#ffd23f" : undefined} />
                    <span className="font-display text-sm text-[#b8ff29]">{target.name}</span>
                  </>
                ) : (
                  <span className="font-display anim-blink text-sm text-[#8d7bb5]">🤔</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
