const ITEMS = ["OUI ❤️", "NON 😈", "OUI ❤️", "NON 😈", "OUI ❤️", "NON 😈", "OUI ❤️", "NON 😈"];

export default function Ticker({ text }: { text?: string }) {
  const row = text ? Array(8).fill(text) : ITEMS;
  return (
    <div className="relative z-30 -rotate-1 border-y-4 border-[#26051a] bg-[#ffd23f] py-1.5 overflow-hidden select-none shadow-[0_6px_0_rgba(38,5,26,0.4)]">
      <div className="ticker-track">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {row.map((item, i) => (
              <span
                key={`${half}-${i}`}
                className="font-display mx-4 whitespace-nowrap text-sm tracking-wide text-[#26051a] sm:text-base"
              >
                {item}
                <span className="ml-8 text-[#ff2e63]">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
