import { useState } from "react";
import { sfx } from "../lib/sound";

interface Props {
  onStart: (asker: string, answerer: string) => void;
}

const RULES = [
  { icon: "💬", text: "15 questions, 5 niveaux de plus en plus corsés" },
  { icon: "❤️", text: "Chaque « Oui » rend le bouton Oui plus gros et irrésistible" },
  { icon: "😈", text: "Le bouton Non s'enfuit… bonne chance pour l'attraper" },
  { icon: "🏆", text: "Un résultat de couple 100 % personnalisé à la fin" },
];

export default function StartScreen({ onStart }: Props) {
  const [asker, setAsker] = useState("");
  const [answerer, setAnswerer] = useState("");

  const start = () => {
    sfx.tada();
    onStart(asker.trim() || "Chéri·e", answerer.trim() || "Chéri·e");
  };

  return (
    <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-4 py-10">
      {/* Gros cœur décoratif derrière la carte */}
      <div className="ring-pulse relative -mb-10 flex h-24 w-24 items-center justify-center rounded-full bg-[#ff2e63] shadow-[0_0_60px_rgba(255,46,99,0.6)]">
        <svg viewBox="0 0 24 24" className="h-14 w-14 fill-[#fff3e4] anim-wiggle" aria-hidden="true">
          <path d="M12 21s-7.5-4.6-10-9.2C.5 8.6 2.4 4.5 6.2 4.1 8.6 3.8 10.8 5 12 7c1.2-2 3.4-3.2 5.8-2.9 3.8.4 5.7 4.5 4.2 7.7C19.5 16.4 12 21 12 21z" />
        </svg>
      </div>

      <main className="anim-pop sticker relative w-full max-w-xl rounded-[28px] px-6 py-8 sm:px-10 sm:py-10" style={{ transform: "rotate(-1.4deg)" }}>
        {/* Stickers éparpillés */}
        <span className="font-display absolute -left-3 -top-4 rotate-[-8deg] rounded-full border-3 border-[#26051a] bg-[#2ec4b6] px-3 py-1 text-xs text-[#083a35] shadow-[3px_3px_0_rgba(38,5,26,0.5)] sm:text-sm" style={{ borderWidth: 3 }}>
          POUR 2 JOUEURS
        </span>
        <span className="font-display absolute -right-3 top-16 rotate-[6deg] rounded-full border-3 border-[#26051a] bg-[#ff7eb6] px-3 py-1 text-xs text-[#4d0226] shadow-[3px_3px_0_rgba(38,5,26,0.5)] sm:text-sm" style={{ borderWidth: 3 }}>
          100 % LOVE
        </span>

        <p className="font-display text-center text-sm tracking-[0.25em] text-[#ff2e63]">
          LE JEU DES AMOUREUX
        </p>
        <h1 className="font-display mt-1 text-center leading-[0.9] text-[#26051a]">
          <span className="block text-6xl sm:text-7xl" style={{ color: "#ff2e63" }}>
            OUI…
          </span>
          <span className="mt-1 block text-3xl sm:text-4xl">
            ou <span className="relative inline-block px-2"><span className="absolute inset-0 -rotate-2 rounded-lg bg-[#26051a]" /><span className="relative text-[#ffd23f]">NON ?</span></span>
          </span>
        </h1>
        <p className="mt-3 text-center text-base font-semibold text-[#6b3a55] sm:text-lg">
          Le jeu où le bouton Non n'a aucune chance 😈
        </p>

        {/* Prénoms */}
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="font-display mb-1 block text-sm tracking-wide text-[#26051a]">💘 Ton prénom</span>
            <input
              className="input-chunky w-full rounded-[14px] px-4 py-3 text-base font-bold"
              placeholder="Roméo"
              maxLength={14}
              value={asker}
              onChange={(e) => setAsker(e.target.value)}
            />
            <span className="mt-1 block text-xs font-semibold text-[#8a5a74]">celui/celle qui pose les questions</span>
          </label>
          <label className="block">
            <span className="font-display mb-1 block text-sm tracking-wide text-[#26051a]">😈 Le prénom de ta moitié</span>
            <input
              className="input-chunky w-full rounded-[14px] px-4 py-3 text-base font-bold"
              placeholder="Juliette"
              maxLength={14}
              value={answerer}
              onChange={(e) => setAnswerer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && start()}
            />
            <span className="mt-1 block text-xs font-semibold text-[#8a5a74]">la victime… pardon, la star du jeu</span>
          </label>
        </div>

        {/* Règles */}
        <ul className="mt-6 space-y-2 rounded-[18px] border-3 border-dashed border-[#c9a9b8] bg-[#fffaf2] p-4" style={{ borderWidth: 3 }}>
          {RULES.map((r) => (
            <li key={r.text} className="flex items-start gap-3 text-sm font-semibold text-[#4d2438] sm:text-base">
              <span className="text-lg leading-none">{r.icon}</span>
              <span>{r.text}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={start}
          className="btn-3d btn-start font-display mx-auto mt-7 block w-full rounded-full px-8 py-4 text-2xl sm:text-3xl"
        >
          C'EST PARTI ! 💘
        </button>
        <p className="mt-4 text-center text-xs font-semibold text-[#8a5a74]">
          📱 Le téléphone changera de main — préparez vos cœurs
        </p>
      </main>

      <p className="font-display relative z-10 mt-6 text-xs tracking-[0.2em] text-[#ff7eb6]/70">
        ❤ INTERDIT DE RÉPONDRE À LA PLACE DE L'AUTRE ❤
      </p>
    </div>
  );
}
