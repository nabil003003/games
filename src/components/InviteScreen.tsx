import { useState } from "react";
import type { InvitePayload } from "../lib/invite";
import { sfx } from "../lib/sound";

interface Props {
  payload: InvitePayload;
  onAccept: (answererName: string) => void;
  onHome: () => void;
}

export default function InviteScreen({ payload, onAccept, onHome }: Props) {
  const [name, setName] = useState(payload.p ?? "");
  const n = payload.q.length;

  const accept = () => {
    sfx.tada();
    onAccept(name.trim() || "Mystery Lover");
  };

  return (
    <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-4 py-10">
      {/* Envelope */}
      <div className="anim-wiggle relative -mb-8 flex h-24 w-28 items-center justify-center">
        <span className="absolute inset-x-0 top-2 h-16 rounded-xl border-3 border-[#26051a] bg-[#ff8a5c] shadow-[0_0_40px_rgba(255,138,92,0.5)]" style={{ borderWidth: 3 }} />
        <span className="absolute left-1/2 top-0 -translate-x-1/2 border-x-[52px] border-t-[38px] border-x-transparent border-t-[#ffd23f] drop-shadow-md" style={{ filter: "drop-shadow(0 3px 0 #26051a)" }} />
        <span className="absolute top-8 text-3xl">💘</span>
      </div>

      <main className="anim-stamp sticker relative w-full max-w-xl rounded-[28px] px-6 py-8 text-center sm:px-10" style={{ transform: "rotate(0.8deg)" }}>
        <p className="font-display text-sm tracking-[0.3em] text-[#ff2e63]">💌 LOVE LETTER DETECTED</p>

        <h1 className="font-display mt-3 leading-tight text-[#26051a]">
          <span className="block text-3xl sm:text-4xl">You've been invited by</span>
          <span className="mt-1 block text-5xl sm:text-6xl" style={{ color: "#ff2e63" }}>
            {payload.a}
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-md text-base font-semibold text-[#6b3a55] sm:text-lg">
          They wrote <b className="text-[#26051a]">{n} question{n > 1 ? "s" : ""}</b> just for you.
          The <span className="text-[#ff2e63] font-bold">Yes</span> button grows… the{" "}
          <span className="text-[#26051a] font-bold">No</span> button runs away. You know the drill 😈
        </p>

        {/* Mini rules */}
        <div className="mx-auto mt-5 grid max-w-sm gap-2 text-left">
          {[
            ["❤️", `Answer ${n} question${n > 1 ? "s" : ""} — Yes or No only`],
            ["😈", "The No button dodges, taunts and escapes"],
            ["🏆", "A personalized couple result at the end"],
          ].map(([icon, text]) => (
            <p key={text} className="flex items-center gap-2 rounded-xl bg-[#ffe9d6] px-3 py-2 text-sm font-bold text-[#4d2438]">
              <span>{icon}</span>
              <span>{text}</span>
            </p>
          ))}
        </div>

        {/* Name */}
        <label className="mx-auto mt-6 block max-w-sm text-left">
          <span className="font-display mb-1 block text-sm text-[#26051a]">😇 Who's answering?</span>
          <input
            className="input-chunky w-full rounded-[14px] px-4 py-3 text-center text-base font-bold"
            placeholder={payload.p ? payload.p : "Type your name…"}
            maxLength={18}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && accept()}
          />
        </label>

        <button
          type="button"
          onClick={accept}
          className="btn-3d btn-start font-display mx-auto mt-6 block w-full max-w-sm rounded-full px-8 py-4 text-2xl"
        >
          ACCEPT THE CHALLENGE 💪
        </button>

        <button
          type="button"
          onClick={onHome}
          className="font-display mt-4 text-xs tracking-wider text-[#8a5a74] underline-offset-4 transition hover:text-[#ff2e63] hover:underline"
        >
          not for me — take me home
        </button>
      </main>

      <p className="font-display relative z-10 mt-6 text-xs tracking-[0.2em] text-[#ff7eb6]/70">
        ❤ COURAGE, {payload.a.toUpperCase()} IS COUNTING ON YOU ❤
      </p>
    </div>
  );
}
