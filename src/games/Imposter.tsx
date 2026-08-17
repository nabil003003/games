import { useEffect, useRef, useState } from "react";
import { useParty, type Player } from "../store";
import { IMPOSTER_PACKS, IMPOSTER_TEMPLATES, type ImposterPack } from "../data/content";
import { charById } from "../data/characters";
import { CharSprite, TimerBar, useCountdown, Handoff } from "../components/ui";
import { sfx } from "../lib/sound";

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

type Phase = "reveal" | "ask" | "vote" | "lastchance" | "result";

export default function Imposter({ onFinished }: { onFinished: (winners: string[]) => void }) {
  const { players, settings, addPoints, float, announce, trackStat } = useParty();
  const alive = players.filter((p) => p.alive);

  const setup = useRef<{ pack: ImposterPack; roles: Map<string, string>; imposters: string[]; reverse: boolean } | null>(null);
  if (!setup.current) {
    const pack = pick(IMPOSTER_PACKS);
    const [a, b] = pack.items;
    const roles = new Map<string, string>();
    const ids = alive.map((p) => p.id);
    const mode = settings.imposterMode;
    const reverse = mode === "reverse" && ids.length >= 3;
    let imposters: string[] = [];
    if (reverse) {
      const unique = ids[Math.floor(Math.random() * ids.length)];
      imposters = [unique];
      ids.forEach((id) => roles.set(id, id === unique ? a.word : b.word));
    } else {
      const count = mode === "double" ? Math.min(2, Math.max(1, ids.length - 2)) : 1;
      imposters = shuffle(ids).slice(0, count);
      ids.forEach((id) => roles.set(id, imposters.includes(id) ? b.word : a.word));
    }
    setup.current = { pack, roles, imposters, reverse };
  }
  const { pack, roles, imposters, reverse } = setup.current;
  const majorityWord = reverse ? pack.items[1].word : pack.items[0].word;

  const [phase, setPhase] = useState<Phase>("reveal");
  const [revealIdx, setRevealIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [askIdx, setAskIdx] = useState(0);
  const [qText, setQText] = useState("");
  const [warn, setWarn] = useState(false);
  const [askedLog, setAskedLog] = useState<string[]>([]);
  const [voteIdx, setVoteIdx] = useState(0);
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [exiled, setExiled] = useState<Player | null>(null);
  const [guess, setGuess] = useState("");
  const [tally, setTally] = useState<{ p: Player; count: number }[]>([]);
  const done = useRef(false);

  const asker = alive[Math.min(askIdx, alive.length - 1)];
  const voter = alive[Math.min(voteIdx, alive.length - 1)];

  // ——— Secret reveal phase ———
  useEffect(() => {
    if (phase !== "reveal") return;
    const p = alive[revealIdx];
    if (!p) return;
    if (p.isBot) {
      const t = window.setTimeout(() => {
        if (revealIdx + 1 >= alive.length) {
          setPhase("ask");
          announce("🕵️ QUESTION TIME", "Don't be too obvious…", "#9b5cff");
        } else setRevealIdx((i) => i + 1);
      }, 700);
      return () => clearTimeout(t);
    }
  }, [phase, revealIdx, alive.length]);

  const nextReveal = () => {
    sfx.click();
    setRevealed(false);
    if (revealIdx + 1 >= alive.length) {
      setPhase("ask");
      announce("🕵️ QUESTION TIME", "Ask clever questions. Don't spill the word!", "#9b5cff");
    } else setRevealIdx((i) => i + 1);
  };

  // ——— Ask phase ———
  const askLeft = useCountdown(
    settings.timer,
    () => {
      if (phase === "ask" && !asker.isBot) submitQuestion(pick(IMPOSTER_TEMPLATES));
    },
    phase === "ask",
    askIdx,
  );

  useEffect(() => {
    if (phase !== "ask" || !asker.isBot) return;
    const t = window.setTimeout(() => submitQuestion(pick(IMPOSTER_TEMPLATES)), 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, askIdx]);

  const submitQuestion = (text: string) => {
    const myWord = roles.get(asker.id) ?? "";
    const item = pack.items.find((it) => it.word === myWord);
    const low = text.toLowerCase();
    const tooSpecific = item?.hot.some((h) => low.includes(h));
    if (tooSpecific) {
      setWarn(true);
      sfx.buzz();
      float("⚠️");
      return;
    }
    setWarn(false);
    setQText("");
    setAskedLog((l) => [...l, `${asker.name}: “${text}”`]);
    sfx.whoosh();
    if (askIdx + 1 >= alive.length) {
      setPhase("vote");
      announce("🗳️ VOTE!", "Who's the imposter? Choose wisely.", "#ff3d81");
    } else setAskIdx((i) => i + 1);
  };

  // ——— Vote phase ———
  const voteLeft = useCountdown(
    15,
    () => {
      if (phase === "vote" && !voter.isBot) castVote(pick(alive.filter((p) => p.id !== voter.id)).id);
    },
    phase === "vote",
    voteIdx,
  );

  useEffect(() => {
    if (phase !== "vote" || !voter.isBot) return;
    const t = window.setTimeout(() => {
      const targets = alive.filter((p) => p.id !== voter.id);
      castVote(pick(targets).id);
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, voteIdx]);

  const castVote = (targetId: string) => {
    sfx.click();
    const next = { ...votes, [voter.id]: targetId };
    setVotes(next);
    if (voteIdx + 1 >= alive.length) {
      // tally
      const counts = new Map<string, number>();
      Object.values(next).forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
      const max = Math.max(...counts.values());
      const top = alive.filter((p) => (counts.get(p.id) ?? 0) === max);
      const out = pick(top);
      setTally(alive.map((p) => ({ p, count: counts.get(p.id) ?? 0 })).sort((a, b) => b.count - a.count));
      setExiled(out);
      if (imposters.includes(out.id)) {
        setPhase("lastchance");
        announce("😱 " + out.name.toUpperCase() + " CAUGHT?!", "One last chance to steal it back…", "#ffd23f");
        if (out.isBot) {
          window.setTimeout(() => finish(Math.random() < 0.4 ? majorityWord : "banana split", out), 1600);
        }
      } else {
        finish(null, out);
      }
    } else setVoteIdx((i) => i + 1);
  };

  const finish = (guessedWord: string | null, out: Player) => {
    if (done.current) return;
    done.current = true;
    const guessedRight = !!guessedWord && guessedWord.trim().toLowerCase() === majorityWord.toLowerCase();
    const winners: string[] = [];
    if (imposters.includes(out.id) && guessedRight) {
      imposters.forEach((id) => { addPoints(id, 200); winners.push(id); trackStat(id, "imposterWins"); });
      announce("🤯 " + out.name.toUpperCase() + " GUESSED IT!", `The word was ${majorityWord}. +200 steal!`, "#ffd23f");
    } else if (imposters.includes(out.id)) {
      alive.filter((p) => !imposters.includes(p.id)).forEach((p) => { addPoints(p.id, 100); winners.push(p.id); trackStat(p.id, "imposterWins"); });
      imposters.forEach((id) => addPoints(id, -100));
      announce("🎉 IMPOSTER CAUGHT!", `The secret word was ${majorityWord}!`, "#b8ff29");
    } else {
      imposters.forEach((id) => { addPoints(id, 150); winners.push(id); trackStat(id, "imposterWins"); });
      addPoints(out.id, -50);
      announce("😈 WRONG PERSON!", `${out.name} was innocent. Imposters laugh. +150`, "#ff3d81");
    }
    float("🕵️");
    setPhase("result");
    window.setTimeout(() => onFinished(winners), 2300);
  };

  // ——— Render ———
  if (phase === "reveal") {
    const p = alive[revealIdx];
    const myWord = roles.get(p.id) ?? "?";
    const isImp = imposters.includes(p.id);
    return (
      <div className="flex flex-col items-center">
        {!revealed ? (
          <Handoff
            player={p}
            title={`SECRET WORD ${revealIdx + 1}/${alive.length}`}
            sub="Make sure nobody is peeking over your shoulder 👀"
            onReady={() => { setRevealed(true); sfx.pop(); }}
          />
        ) : (
          <div className="anim-pop flex flex-col items-center gap-4 text-center">
            <p className="font-display text-sm tracking-[0.3em] text-[#9b5cff]">{pack.category.toUpperCase()} {pack.emoji}</p>
            <div className="card-cream anim-rainbow px-10 py-8" style={{ borderWidth: 4 }}>
              <p className="font-display text-5xl text-[#170a2e] sm:text-6xl">{myWord}</p>
            </div>
            <p className="max-w-sm text-sm font-bold text-[#c9b8e8]">
              {reverse && isImp
                ? "⚠️ You are the ONLY one with this word. Everyone else shares a different one. Blend in. Act natural."
                : "Memorize it. One (or more) of you got a DIFFERENT word. Ask questions. Find the imposter. Don't be obvious."}
            </p>
            <button type="button" className="btn btn-violet rounded-full px-8 py-3.5 text-xl" onClick={nextReveal}>
              GOT IT — HIDE & PASS 🙈
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-5">
      {phase === "ask" && (
        <>
          <div className="w-full">
            <TimerBar seconds={askLeft} total={settings.timer} />
          </div>
          <div className="anim-pop flex items-center gap-3">
            <CharSprite charId={asker.charId} size={64} anim="dance" />
            <div>
              <p className="font-display text-xl text-white">{asker.name}, ask the group a question</p>
              <p className="text-xs font-bold text-[#8d7bb5]">Your word: <span className="text-[#b8ff29]">{roles.get(asker.id)}</span> · Be clever, not obvious!</p>
            </div>
          </div>
          {asker.isBot ? (
            <p className="font-display anim-blink text-sm text-[#23e5ff]">🤖 {asker.name} is thinking of a question…</p>
          ) : (
            <div className="flex w-full flex-col gap-2">
              <div className="flex gap-2">
                <input
                  className="input-ink flex-1 px-4 py-3 font-semibold"
                  placeholder="e.g. Would you normally eat it?"
                  value={qText}
                  maxLength={70}
                  onChange={(e) => { setQText(e.target.value); setWarn(false); }}
                  onKeyDown={(e) => e.key === "Enter" && qText.trim() && submitQuestion(qText.trim())}
                />
                <button type="button" className="btn btn-lime rounded-2xl px-6 text-lg" onClick={() => qText.trim() && submitQuestion(qText.trim())}>
                  ASK 🎤
                </button>
              </div>
              {warn && (
                <p className="anim-shake font-display rounded-xl border-2 border-[#ff4d4d] bg-[#ff4d4d]/15 px-3 py-2 text-sm text-[#ff8a8a]">
                  ⚠️ TOO SPECIFIC! That basically says your word. Rephrase or eat the clock.
                </p>
              )}
              <div className="flex flex-wrap gap-1.5">
                {IMPOSTER_TEMPLATES.slice(0, 5).map((t) => (
                  <button key={t} type="button" onClick={() => submitQuestion(t)} className="chip px-3 py-1.5 text-xs font-bold text-[#c9b8e8] transition hover:bg-white/15">
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {askedLog.length > 0 && (
        <div className="card w-full max-w-xl p-4">
          <p className="font-display mb-2 text-xs tracking-widest text-[#8d7bb5]">📜 THE INTERROGATION SO FAR</p>
          <ul className="max-h-36 space-y-1 overflow-y-auto">
            {askedLog.map((l, i) => (
              <li key={i} className="text-sm font-semibold text-[#e8d9ff]">{l}</li>
            ))}
          </ul>
        </div>
      )}

      {phase === "vote" && (
        <>
          <div className="w-full">
            <TimerBar seconds={voteLeft} total={15} danger />
          </div>
          {!voter.isBot ? (
            <div className="anim-pop flex items-center gap-3">
              <CharSprite charId={voter.charId} size={52} anim="dance" />
              <p className="font-display text-lg text-white">
                {voter.name}, who got the different word? <span className="text-[#ff3d81]">Point the finger 🫵</span>
              </p>
            </div>
          ) : (
            <p className="font-display anim-blink text-sm text-[#23e5ff]">🤖 {voter.name} is voting…</p>
          )}
          {!voter.isBot && revealedVoteUI(voter)}
        </>
      )}

      {phase === "lastchance" && exiled && (
        <div className="anim-pop flex w-full max-w-md flex-col items-center gap-4 text-center">
          <CharSprite charId={exiled.charId} size={100} anim="angry" />
          <p className="font-display text-2xl text-[#ffd23f]">{exiled.name}, you're accused! Guess the secret word to STEAL the win (+200)!</p>
          {exiled.isBot ? (
            <p className="font-display anim-blink text-sm text-[#23e5ff]">🤖 {exiled.name} is gambling everything…</p>
          ) : (
            <div className="flex w-full gap-2">
              <input
                className="input-ink flex-1 px-4 py-3 font-display text-lg uppercase"
                placeholder="THE WORD IS…"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && finish(guess, exiled)}
              />
              <button type="button" className="btn btn-yellow rounded-2xl px-6 text-lg" onClick={() => finish(guess, exiled)}>
                GUESS!
              </button>
            </div>
          )}
        </div>
      )}

      {phase === "result" && exiled && (
        <div className="anim-stamp flex flex-col items-center gap-3 text-center">
          <p className="font-display text-sm tracking-[0.3em] text-[#8d7bb5]">FINAL TALLY</p>
          <div className="w-full max-w-sm space-y-1.5">
            {tally.map((t) => (
              <div key={t.p.id} className="flex items-center gap-2">
                <CharSprite charId={t.p.charId} size={30} anim="none" />
                <div className="h-5 flex-1 overflow-hidden rounded-full bg-black/40">
                  <div className="h-full rounded-full bg-[#9b5cff]" style={{ width: `${Math.min(100, t.count * 33)}%` }} />
                </div>
                <span className="font-display w-6 text-sm text-white">{t.count}</span>
              </div>
            ))}
          </div>
          <p className="font-display text-3xl text-white">
            {exiled.name} got the boot {imposters.includes(exiled.id) ? "👢🕵️" : "👢😇"}
          </p>
        </div>
      )}
    </div>
  );

  function revealedVoteUI(v: Player) {
    return (
      <div className="anim-pop grid w-full max-w-md grid-cols-2 gap-3 sm:grid-cols-3">
        {alive.filter((p) => p.id !== v.id).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => castVote(t.id)}
            className="card flex flex-col items-center gap-2 p-4 transition hover:-translate-y-1 hover:border-[#ff3d81]"
          >
            <CharSprite charId={t.charId} size={56} anim="idle" />
            <span className="font-display text-sm text-white">{t.name}</span>
            <span className="font-display text-xs text-[#ff3d81]">SUS? 🫵</span>
          </button>
        ))}
      </div>
    );
  }
}
