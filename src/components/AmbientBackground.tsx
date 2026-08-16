import { useMemo } from "react";

export type Mood = "sweet" | "spicy" | "party";

const CHARS: Record<Mood, string[]> = {
  sweet: ["❤", "💗", "💘", "💖", "♥", "💕"],
  spicy: ["🔥", "❤️‍🔥", "✨", "💥", "🌶️", "❤"],
  party: ["❤", "💖", "✨", "🎉", "💘", "💛"],
};

interface FloatItem {
  left: number;
  delay: number;
  dur: number;
  size: number;
  o: number;
  r: number;
  char: string;
}

export default function AmbientBackground({ mood }: { mood: Mood }) {
  const hearts = useMemo<FloatItem[]>(() => {
    const chars = CHARS[mood];
    return Array.from({ length: 20 }, (_, i) => ({
      left: (i * 53 + 11) % 100,
      delay: -((i * 1.73) % 16),
      dur: 11 + ((i * 2.9) % 12),
      size: 13 + ((i * 7) % 26),
      o: 0.12 + ((i * 13) % 30) / 100,
      r: ((i * 47) % 70) - 35,
      char: chars[i % chars.length],
    }));
  }, [mood]);

  const sparkles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: (i * 37 + 19) % 100,
        top: (i * 53 + 13) % 100,
        delay: (i * 0.9) % 4,
        dur: 2.4 + ((i * 1.3) % 2.5),
        size: 9 + ((i * 5) % 12),
      })),
    [],
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {hearts.map((h, i) => (
        <span
          key={`h-${mood}-${i}`}
          className="anim-floaty absolute"
          style={{
            left: `${h.left}%`,
            top: 0,
            fontSize: h.size,
            opacity: 0,
            ["--o" as string]: h.o,
            ["--r" as string]: `${h.r}deg`,
            animationDelay: `${h.delay}s`,
            animationDuration: `${h.dur}s`,
            filter: "blur(0.4px)",
          }}
        >
          {h.char}
        </span>
      ))}
      {sparkles.map((s, i) => (
        <span
          key={`s-${i}`}
          className="anim-twinkle absolute font-display"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            fontSize: s.size,
            color: "#ffd23f",
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        >
          ✦
        </span>
      ))}
      <div className="grain" />
    </div>
  );
}
