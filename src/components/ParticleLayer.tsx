import { useMemo } from "react";

export interface Burst {
  id: number;
  x: number;
  y: number;
  emojis: string[];
  count?: number;
  power?: number; // 1 = normal, 2 = gros burst
}

function BurstFX({ burst }: { burst: Burst }) {
  const parts = useMemo(() => {
    const n = burst.count ?? 14;
    const mul = burst.power === 2 ? 1.6 : 1;
    return Array.from({ length: n }, (_, i) => ({
      emoji: burst.emojis[i % burst.emojis.length],
      tx: (Math.random() * 2 - 1) * 240 * mul,
      ty: (Math.random() * 1.3 - 1.05) * 320 * mul,
      rot: (Math.random() * 2 - 1) * 560,
      size: (15 + Math.random() * 22) * mul,
      dur: 0.7 + Math.random() * 0.55,
      delay: Math.random() * 0.1,
      sc: 0.6 + Math.random() * 0.8,
    }));
  }, [burst]);

  return (
    <>
      {parts.map((p, i) => (
        <span
          key={`${burst.id}-${i}`}
          className="particle"
          style={{
            ["--x" as string]: `${burst.x}px`,
            ["--y" as string]: `${burst.y}px`,
            ["--tx" as string]: `${p.tx}px`,
            ["--ty" as string]: `${p.ty}px`,
            ["--rot" as string]: `${p.rot}deg`,
            ["--size" as string]: `${p.size}px`,
            ["--dur" as string]: `${p.dur}s`,
            ["--delay" as string]: `${p.delay}s`,
            ["--sc" as string]: p.sc,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </>
  );
}

export default function ParticleLayer({ bursts }: { bursts: Burst[] }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden="true">
      {bursts.map((b) => (
        <BurstFX key={b.id} burst={b} />
      ))}
    </div>
  );
}
