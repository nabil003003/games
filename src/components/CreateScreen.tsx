import { useEffect, useMemo, useRef, useState } from "react";
import { buildCustomQuestions, type GameSession } from "../data/questions";
import { makeInviteUrl, type InvitePayload } from "../lib/invite";
import { sfx } from "../lib/sound";

interface Props {
  onBack: () => void;
  onPlayNow: (session: GameSession) => void;
}

interface DraftQ {
  id: number;
  t: string;
  h: string;
}

const IDEAS = [
  "Do you still get butterflies when my name pops up on your phone?",
  "Would you pause your game mid-match just to kiss me?",
  "Have you ever re-read our old messages and smiled like an idiot?",
  "Do you think we'd survive a zombie apocalypse together?",
  "Would you eat my leftover fries even though you said you weren't hungry?",
];

let nextId = 1;
const newQ = (t = "", h = ""): DraftQ => ({ id: nextId++, t, h });

export default function CreateScreen({ onBack, onPlayNow }: Props) {
  const [asker, setAsker] = useState("");
  const [partner, setPartner] = useState("");
  const [questions, setQuestions] = useState<DraftQ[]>([newQ(), newQ(), newQ()]);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const linkRef = useRef<HTMLInputElement>(null);

  // If anything changes after a link was generated, the old link is stale.
  const fingerprint = `${asker}|${partner}|${JSON.stringify(questions)}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    setLink(null);
    setCopied(false);
    setError(null);
  }, [fingerprint]);

  const askerName = asker.trim() || "Your Love";
  const partnerName = partner.trim();
  const filled = questions.filter((q) => q.t.trim());

  const payload: InvitePayload | null = useMemo(
    () =>
      filled.length
        ? {
            v: 1,
            a: askerName,
            ...(partnerName ? { p: partnerName } : {}),
            q: filled.map((q) => ({ t: q.t.trim(), ...(q.h.trim() ? { h: q.h.trim() } : {}) })),
          }
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [askerName, partnerName, JSON.stringify(questions)],
  );

  const setQ = (id: number, patch: Partial<DraftQ>) =>
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q)));

  const addQ = () => { setQuestions((qs) => [...qs, newQ()]); sfx.click(); };
  const removeQ = (id: number) => { setQuestions((qs) => qs.filter((q) => q.id !== id)); sfx.boing(); };
  const loadIdeas = () => {
    setQuestions((qs) => [...qs, ...IDEAS.map((t) => newQ(t))]);
    sfx.levelUp();
  };

  const generate = () => {
    if (!payload) {
      setError("Write at least one question first 💌");
      sfx.boing();
      return;
    }
    setError(null);
    setLink(makeInviteUrl(payload));
    setCopied(false);
    sfx.tada();
  };

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      sfx.pop();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      linkRef.current?.select();
      setCopied(false);
    }
  };

  const playNow = () => {
    if (!payload) return;
    onPlayNow({
      asker: askerName,
      answerer: partnerName || "Your Love",
      questions: buildCustomQuestions(payload.q),
      custom: true,
    });
  };

  const whatsApp = link
    ? `https://wa.me/?text=${encodeURIComponent(`I made a little game for you… 💘 Open it (and be honest 😈):\n${link}`)}`
    : "#";

  return (
    <div className="relative z-10 mx-auto w-full max-w-2xl px-4 pb-20 pt-8">
      <button
        type="button"
        onClick={onBack}
        className="font-display text-xs tracking-wider text-[#ff7eb6]/70 transition hover:text-[#ff7eb6]"
      >
        ← BACK
      </button>

      <header className="anim-pop mt-3 text-center">
        <p className="font-display text-sm tracking-[0.25em] text-[#ffd23f]">✍️ GAME BUILDER</p>
        <h1 className="font-display mt-1 text-5xl leading-none text-[#fff3e4] sm:text-6xl">
          Write the <span className="text-[#ff2e63]">questions</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm font-semibold text-[#e8b7cd] sm:text-base">
          Craft any number of questions for your partner. We'll turn them into a
          secret invite link — the Yes button grows, the No button runs, just like always 😈
        </p>
      </header>

      {/* Names */}
      <section className="anim-pop sticker mt-7 rounded-[22px] px-5 py-5" style={{ transform: "rotate(-0.8deg)" }}>
        <p className="font-display text-sm tracking-widest text-[#ff2e63]">WHO'S PLAYING?</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="font-display mb-1 block text-sm text-[#26051a]">💘 Your name</span>
            <input
              className="input-chunky w-full rounded-[14px] px-4 py-3 text-base font-bold"
              placeholder="e.g. Alex"
              maxLength={18}
              value={asker}
              onChange={(e) => setAsker(e.target.value)}
            />
            <span className="mt-1 block text-xs font-semibold text-[#8a5a74]">shown as “who invited you”</span>
          </label>
          <label className="block">
            <span className="font-display mb-1 block text-sm text-[#26051a]">😈 Partner's name <span className="text-[#8a5a74]">(optional)</span></span>
            <input
              className="input-chunky w-full rounded-[14px] px-4 py-3 text-base font-bold"
              placeholder="e.g. Sam"
              maxLength={18}
              value={partner}
              onChange={(e) => setPartner(e.target.value)}
            />
            <span className="mt-1 block text-xs font-semibold text-[#8a5a74]">they can also type it themselves</span>
          </label>
        </div>
      </section>

      {/* Questions */}
      <section className="anim-pop sticker mt-6 rounded-[22px] px-5 py-5" style={{ transform: "rotate(0.7deg)" }}>
        <div className="flex items-center justify-between gap-2">
          <p className="font-display text-sm tracking-widest text-[#ff2e63]">
            YOUR QUESTIONS <span className="text-[#8a5a74]">({filled.length})</span>
          </p>
          <button
            type="button"
            onClick={loadIdeas}
            className="font-display rounded-full border-2 border-[#26051a] bg-[#2ec4b6] px-3 py-1 text-xs text-[#083a35] transition hover:scale-105 active:scale-95"
          >
            💡 NEED IDEAS? +{IDEAS.length}
          </button>
        </div>

        <ol className="mt-4 space-y-3">
          {questions.map((q, idx) => (
            <li key={q.id} className="rounded-[16px] border-2 border-[#e5c9d6] bg-[#fffaf2] p-3">
              <div className="flex items-start gap-2">
                <span className="font-display mt-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#26051a] text-xs text-[#ffd23f]">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <input
                    className="input-chunky w-full rounded-[12px] px-3 py-2.5 text-base font-bold"
                    placeholder="Type your question… e.g. Do you love me more than coffee?"
                    maxLength={140}
                    value={q.t}
                    onChange={(e) => setQ(q.id, { t: e.target.value })}
                  />
                  <input
                    className="input-chunky mt-2 w-full rounded-[12px] px-3 py-2 text-sm font-semibold"
                    placeholder="Optional cheeky hint… (e.g. think carefully ☕)"
                    maxLength={90}
                    value={q.h}
                    onChange={(e) => setQ(q.id, { h: e.target.value })}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeQ(q.id)}
                  aria-label="Remove question"
                  className="font-display mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#26051a] bg-[#ff5d5d] text-sm text-white transition hover:rotate-90 active:scale-90"
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={addQ}
          className="font-display mt-4 w-full rounded-[14px] border-3 border-dashed border-[#c9a9b8] bg-transparent px-4 py-3 text-sm tracking-wider text-[#8a5a74] transition hover:border-[#ff2e63] hover:text-[#ff2e63]"
          style={{ borderWidth: 3 }}
        >
          ＋ ADD ANOTHER QUESTION
        </button>
      </section>

      {/* Generate / link */}
      <section className="anim-pop mt-6 text-center">
        {error && (
          <p className="font-display mb-3 inline-block rotate-[-1deg] rounded-xl border-2 border-[#b8123f] bg-[#ff2e63] px-4 py-2 text-sm text-white shadow-[4px_4px_0_rgba(184,18,63,0.6)]">
            {error}
          </p>
        )}

        {!link ? (
          <button
            type="button"
            onClick={generate}
            className="btn-3d btn-start font-display w-full rounded-full px-8 py-5 text-2xl sm:text-3xl"
          >
            💘 GENERATE THE INVITE LINK
          </button>
        ) : (
          <div className="sticker rounded-[22px] px-5 py-5 text-left" style={{ transform: "rotate(-0.6deg)" }}>
            <p className="font-display text-center text-sm tracking-widest text-[#2ec4b6]">
              🎉 YOUR SECRET LINK IS READY!
            </p>
            <input
              ref={linkRef}
              readOnly
              value={link}
              onFocus={(e) => e.target.select()}
              className="input-chunky mt-3 w-full truncate rounded-[12px] px-3 py-2.5 text-sm font-bold"
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <button type="button" onClick={copy} className="btn-3d btn-oui font-display rounded-full px-4 py-3 text-base">
                {copied ? "COPIED! ✅" : "📋 COPY LINK"}
              </button>
              <a href={whatsApp} target="_blank" rel="noreferrer" className="btn-3d btn-start font-display rounded-full px-4 py-3 text-center text-base no-underline">
                💬 SEND WHATSAPP
              </a>
              <button type="button" onClick={playNow} className="btn-3d btn-non font-display rounded-full px-4 py-3 text-base">
                ▶️ PLAY NOW HERE
              </button>
            </div>
            <p className="mt-3 text-center text-xs font-semibold text-[#8a5a74]">
              When {partnerName || "your partner"} opens the link, they'll see it's from <b>{askerName}</b> 💌
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
