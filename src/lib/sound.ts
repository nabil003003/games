/* Petits sons synthétisés (WebAudio) — aucune ressource externe. */

let ctx: AudioContext | null = null;
let muted = false;

export const setMuted = (m: boolean) => {
  muted = m;
};
export const isMuted = () => muted;

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  f0: number,
  f1: number,
  dur: number,
  type: OscillatorType = "sine",
  vol = 0.14,
  when = 0,
) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  try {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    const t = c.currentTime + when;
    o.frequency.setValueAtTime(Math.max(1, f0), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  } catch {
    /* silencieux */
  }
}

export const sfx = {
  /** Oui — petit "pop" montant, joyeux */
  pop() {
    tone(520, 950, 0.12, "sine", 0.2);
    tone(1050, 1500, 0.1, "sine", 0.07, 0.04);
  },
  /** Non qui s'enfuit — boïng descendant */
  boing() {
    tone(340, 70, 0.28, "sawtooth", 0.11);
    tone(500, 120, 0.2, "triangle", 0.09, 0.02);
  },
  /** Non attrapé — "scratch" dramatique */
  catch() {
    tone(720, 110, 0.22, "square", 0.09);
    tone(200, 55, 0.32, "triangle", 0.16, 0.04);
  },
  /** Fanfare courte */
  tada() {
    [523, 659, 784, 1047].forEach((f, i) =>
      tone(f, f * 1.01, 0.15, "triangle", 0.12, i * 0.07),
    );
  },
  /** Nouveau niveau */
  levelUp() {
    [392, 523, 659, 784].forEach((f, i) =>
      tone(f, f * 1.02, 0.16, "square", 0.06, i * 0.08),
    );
  },
  /** Niveau final — grave et solennel */
  dramatic() {
    tone(98, 55, 0.65, "sawtooth", 0.16);
    tone(147, 82, 0.6, "sawtooth", 0.1, 0.06);
    tone(65, 40, 0.8, "triangle", 0.14, 0.1);
  },
  /** Grande fanfare de fin */
  finish() {
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) =>
      tone(f, f, 0.26, "triangle", 0.12, i * 0.11),
    );
  },
  click() {
    tone(820, 620, 0.06, "square", 0.05);
  },
  /** Punchy hit */
  hit() {
    tone(180, 60, 0.18, "square", 0.16);
    tone(900, 200, 0.08, "sawtooth", 0.07);
  },
  /** Wrong answer / fail */
  buzz() {
    tone(220, 110, 0.22, "sawtooth", 0.12);
    tone(160, 80, 0.28, "square", 0.08, 0.05);
  },
  /** Coin / reward */
  coin() {
    tone(988, 990, 0.07, "square", 0.08);
    tone(1319, 1320, 0.16, "square", 0.08, 0.07);
  },
  /** Whoosh / pass */
  whoosh() {
    tone(300, 900, 0.16, "sine", 0.07);
  },
  /** Drumroll-ish spin */
  spin() {
    for (let i = 0; i < 8; i++) tone(300 + i * 60, 320 + i * 60, 0.06, "square", 0.04, i * 0.07);
  },
};
