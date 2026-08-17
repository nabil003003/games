import { sfx } from "../lib/sound";

interface Props {
  onCreate: () => void;
  onClassic: () => void;
}

export default function HomeScreen({ onCreate, onClassic }: Props) {
  return (
    <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-4 py-10">
      {/* Pulsing heart */}
      <div className="ring-pulse relative -mb-10 flex h-24 w-24 items-center justify-center rounded-full bg-[#ff2e63] shadow-[0_0_60px_rgba(255,46,99,0.6)]">
        <svg viewBox="0 0 24 24" className="h-14 w-14 fill-[#fff3e4] anim-wiggle" aria-hidden="true">
          <path d="M12 21s-7.5-4.6-10-9.2C.5 8.6 2.4 4.5 6.2 4.1 8.6 3.8 10.8 5 12 7c1.2-2 3.4-3.2 5.8-2.9 3.8.4 5.7 4.5 4.2 7.7C19.5 16.4 12 21 12 21z" />
        </svg>
      </div>

      <main className="anim-pop sticker relative w-full max-w-xl rounded-[28px] px-6 py-8 sm:px-10 sm:py-9" style={{ transform: "rotate(-1.2deg)" }}>
        <span className="font-display absolute -left-3 -top-4 rotate-[-8deg] rounded-full border-3 border-[#26051a] bg-[#2ec4b6] px-3 py-1 text-xs text-[#083a35] shadow-[3px_3px_0_rgba(38,5,26,0.5)] sm:text-sm" style={{ borderWidth: 3 }}>
          2 PLAYERS
        </span>
        <span className="font-display absolute -right-3 top-16 rotate-[6deg] rounded-full border-3 border-[#26051a] bg-[#ff7eb6] px-3 py-1 text-xs text-[#4d0226] shadow-[3px_3px_0_rgba(38,5,26,0.5)] sm:text-sm" style={{ borderWidth: 3 }}>
          100% LOVE
        </span>

        <p className="font-display text-center text-sm tracking-[0.25em] text-[#ff2e63]">
          THE LOVERS' GAME
        </p>
        <h1 className="font-display mt-1 text-center leading-[0.9] text-[#26051a]">
          <span className="block text-6xl sm:text-7xl" style={{ color: "#ff2e63" }}>
            YES…
          </span>
          <span className="mt-1 block text-3xl sm:text-4xl">
            or <span className="relative inline-block px-2"><span className="absolute inset-0 -rotate-2 rounded-lg bg-[#26051a]" /><span className="relative text-[#ffd23f]">NO?</span></span>
          </span>
        </h1>
        <p className="mt-3 text-center text-base font-semibold text-[#6b3a55] sm:text-lg">
          The game where the No button stands no chance 😈
        </p>

        {/* Mode picker */}
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => { sfx.tada(); onCreate(); }}
            className="group relative overflow-hidden rounded-[20px] border-3 border-[#26051a] bg-[#ff2e63] px-4 py-5 text-left shadow-[5px_5px_0_rgba(38,5,26,0.5)] transition hover:-translate-y-1 hover:rotate-[-1deg] hover:shadow-[7px_9px_0_rgba(38,5,26,0.5)] active:translate-y-0"
            style={{ borderWidth: 3 }}
          >
            <span className="block text-4xl transition group-hover:scale-110">✍️</span>
            <span className="font-display mt-2 block text-xl leading-tight text-white">
              Create &amp; Invite
            </span>
            <span className="mt-1 block text-sm font-semibold text-[#ffd9e4]">
              Write your own questions, get a link, send it to your love.
            </span>
            <span className="font-display mt-3 inline-block rounded-full bg-white px-3 py-1 text-xs text-[#b8123f]">
              BUILD A GAME →
            </span>
          </button>

          <button
            type="button"
            onClick={() => { sfx.pop(); onClassic(); }}
            className="group relative overflow-hidden rounded-[20px] border-3 border-[#26051a] bg-[#ffd23f] px-4 py-5 text-left shadow-[5px_5px_0_rgba(38,5,26,0.5)] transition hover:-translate-y-1 hover:rotate-[1deg] hover:shadow-[7px_9px_0_rgba(38,5,26,0.5)] active:translate-y-0"
            style={{ borderWidth: 3 }}
          >
            <span className="block text-4xl transition group-hover:scale-110">🎲</span>
            <span className="font-display mt-2 block text-xl leading-tight text-[#26051a]">
              Classic 15
            </span>
            <span className="mt-1 block text-sm font-semibold text-[#5c4300]">
              Play the ready-made 15 questions together on this phone.
            </span>
            <span className="font-display mt-3 inline-block rounded-full bg-[#26051a] px-3 py-1 text-xs text-[#ffd23f]">
              PLAY NOW →
            </span>
          </button>
        </div>

        <p className="mt-5 rounded-xl bg-[#ffe9d6] px-3 py-2 text-center text-xs font-bold text-[#8a5a74]">
          💌 Got an invite link from your partner? Just open it — it knows who sent it!
        </p>
      </main>

      <p className="font-display relative z-10 mt-6 text-xs tracking-[0.2em] text-[#ff7eb6]/70">
        ❤ NO ANSWERING FOR THE OTHER ONE ❤
      </p>
    </div>
  );
}
