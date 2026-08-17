import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getProfile,
  saveProfile,
  levelFromXp,
  tierForRating,
  CHALLENGE_POOL,
  type Profile,
} from "./lib/storage";
import { CHARACTERS } from "./data/characters";
import { sfx } from "./lib/sound";

export type ModeId = "truth" | "imposter" | "xo" | "rush" | "fight" | "mlt";

export interface ModeDef {
  id: ModeId;
  name: string;
  emoji: string;
  color: string;
  desc: string;
  minPlayers: number;
}

export const MODES: ModeDef[] = [
  { id: "truth", name: "Truth or Dare", emoji: "🎭", color: "#ff3d81", desc: "Spin the wheel. Face your fate.", minPlayers: 2 },
  { id: "imposter", name: "Imposter", emoji: "🕵️", color: "#9b5cff", desc: "One of you got the wrong word.", minPlayers: 3 },
  { id: "xo", name: "XO Arena", emoji: "⚔️", color: "#23e5ff", desc: "5×5 grid. Five in a row. Power-ups.", minPlayers: 2 },
  { id: "rush", name: "Mini-Game Rush", emoji: "⚡", color: "#ffd23f", desc: "Random micro-games, zero mercy.", minPlayers: 2 },
  { id: "fight", name: "Fight Night", emoji: "🥊", color: "#ff8a3d", desc: "Cartoon beatdown. Loser sits down.", minPlayers: 2 },
  { id: "mlt", name: "Most Likely To", emoji: "🗳️", color: "#b8ff29", desc: "Vote. Betray. Match the crowd.", minPlayers: 3 },
];

export const EMOTES = ["😂", "😭", "😱", "🔥", "💀", "🤨", "👀", "🎉", "🍗", "👑"];

export interface Player {
  id: string;
  name: string;
  charId: string;
  isBot: boolean;
  score: number;
  streak: number;
  alive: boolean;
}

export interface Settings {
  rounds: number;
  timer: number;
  difficulty: number; // 1..5
  powerUps: boolean;
  imposterMode: "classic" | "double" | "reverse";
  ranked: boolean;
  modes: ModeId[];
}

export const DEFAULT_SETTINGS: Settings = {
  rounds: 6,
  timer: 30,
  difficulty: 2,
  powerUps: true,
  imposterMode: "classic",
  ranked: false,
  modes: ["truth", "imposter", "xo", "rush", "fight", "mlt"],
};

export interface NightResult {
  playerId: string;
  name: string;
  charId: string;
  points: number;
  xp: number;
  coins: number;
  ratingDelta: number;
  tier: string;
  tierColor: string;
  level: number;
  levelUp: boolean;
  unlockedChars: string[];
  streak: number;
}

export interface Award {
  id: string;
  points: number;
}

export interface Floater {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

interface PartyCtx {
  players: Player[];
  settings: Settings;
  night: { sequence: ModeId[]; round: number } | null;
  screen: "hub" | "room" | "game" | "results";
  results: NightResult[];
  roomCode: string;
  floaters: Floater[];
  announceMsg: { id: number; title: string; sub?: string; color?: string } | null;
  setPlayers: (fn: (p: Player[]) => Player[]) => void;
  setSettings: (fn: (s: Settings) => Settings) => void;
  regenCode: () => void;
  goHub: () => void;
  goRoom: () => void;
  startNight: () => void;
  nextRound: () => void;
  addPoints: (id: string, pts: number) => number;
  awardRound: (winnerIds: string[]) => void;
  trackStat: (id: string, stat: "dares" | "imposterWins" | "fightWins", n?: number) => void;
  endNight: () => void;
  float: (emoji: string, x?: number, y?: number) => void;
  announce: (title: string, sub?: string, color?: string) => void;
  eliminate: (id: string) => void;
}

const Ctx = createContext<PartyCtx | null>(null);

export const useParty = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("PartyProvider missing");
  return c;
};

let uidCounter = 0;
const uid = () => `p${Date.now().toString(36)}${(uidCounter++).toString(36)}`;

const makeCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

export const streakMult = (streak: number) =>
  streak >= 10 ? 1.5 : streak >= 5 ? 1.25 : streak >= 3 ? 1.1 : 1;

export const streakLabel = (streak: number) =>
  streak >= 10 ? "🔥🔥🔥 +50%" : streak >= 5 ? "🔥🔥 +25%" : streak >= 3 ? "🔥 +10%" : "";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function PartyProvider({ children }: { children: ReactNode }) {
  const [players, setPlayersState] = useState<Player[]>([
    { id: uid(), name: "You", charId: "chicken", isBot: false, score: 0, streak: 0, alive: true },
  ]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [night, setNight] = useState<{ sequence: ModeId[]; round: number } | null>(null);
  const [screen, setScreen] = useState<"hub" | "room" | "game" | "results">("hub");
  const [results, setResults] = useState<NightResult[]>([]);
  const [roomCode, setRoomCode] = useState(makeCode());
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const [announceMsg, setAnnounceMsg] = useState<PartyCtx["announceMsg"]>(null);

  const pendingStats = useRef<Record<string, Partial<Record<"dares" | "imposterWins" | "fightWins" | "wins" | "bigScores", number>>>>({});
  const floaterId = useRef(0);
  const announceId = useRef(0);

  const setPlayers = useCallback((fn: (p: Player[]) => Player[]) => {
    setPlayersState(fn);
  }, []);
  const setSettings = useCallback((fn: (s: Settings) => Settings) => {
    setSettingsState(fn);
  }, []);

  const goHub = () => setScreen("hub");
  const goRoom = () => setScreen("room");
  const regenCode = () => setRoomCode(makeCode());

  const startNight = () => {
    const modes: ModeId[] = settings.modes.length > 0 ? settings.modes : ["truth"];
    const sequence: ModeId[] = [];
    for (let i = 0; i < settings.rounds; i++) sequence.push(modes[i % modes.length]);
    setNight({ sequence: shuffle(sequence), round: 0 });
    pendingStats.current = {};
    setPlayersState((ps) => ps.map((p) => ({ ...p, score: 0, streak: 0, alive: true })));
    setScreen("game");
  };

  const nextRound = () => {
    setNight((n) => (n ? { ...n, round: n.round + 1 } : n));
  };

  const addPoints = (id: string, pts: number) => {
    let applied = 0;
    setPlayersState((ps) =>
      ps.map((p) => {
        if (p.id !== id) return p;
        const mult = streakMult(p.streak);
        applied = Math.round(pts * mult);
        return { ...p, score: Math.max(0, p.score + applied) };
      }),
    );
    return applied;
  };

  const awardRound = (winnerIds: string[]) => {
    setPlayersState((ps) =>
      ps.map((p) =>
        winnerIds.includes(p.id) ? { ...p, streak: p.streak + 1 } : { ...p, streak: 0 },
      ),
    );
    for (const id of winnerIds) {
      const s = (pendingStats.current[id] ??= {});
      s.wins = (s.wins ?? 0) + 1;
    }
  };

  const trackStat = (id: string, stat: "dares" | "imposterWins" | "fightWins", n = 1) => {
    const s = (pendingStats.current[id] ??= {});
    s[stat] = (s[stat] ?? 0) + n;
  };

  const eliminate = (id: string) => {
    setPlayersState((ps) => ps.map((p) => (p.id === id ? { ...p, alive: false } : p)));
  };

  const endNight = () => {
    if (!night) return;
    const sorted = [...players].sort((a, b) => b.score - a.score);
    const winnerIds = sorted.length > 0 && sorted[0].score > 0 ? [sorted[0].id] : [];
    const res: NightResult[] = players.map((p, idx) => {
      const prof = getProfile(p.name);
      const before = levelFromXp(prof.xp);
      const isWinner = winnerIds.includes(p.id);
      const xp = Math.max(15, Math.round(p.score / 3)) + (isWinner ? 100 : 0);
      const coins = Math.max(5, Math.round(p.score / 8)) + (isWinner ? 50 : 0);
      const half = sorted.length / 2;
      const ratingDelta = settings.ranked
        ? isWinner
          ? 25
          : idx < half
            ? 10
            : -15
        : 0;
      const pending = pendingStats.current[p.id] ?? {};
      const score = p.score;
      if (score >= 500) pending.bigScores = 1;
      const next: Profile = {
        ...prof,
        charId: p.charId,
        xp: prof.xp + xp,
        coins: prof.coins + coins,
        rating: Math.max(0, prof.rating + ratingDelta),
        wins: prof.wins + (pending.wins ?? 0),
        games: prof.games + 1,
        dares: prof.dares + (pending.dares ?? 0),
        imposterWins: prof.imposterWins + (pending.imposterWins ?? 0),
        fightWins: prof.fightWins + (pending.fightWins ?? 0),
        bigScores: prof.bigScores + (pending.bigScores ?? 0),
      };
      const after = levelFromXp(next.xp);
      // auto-unlock characters by level
      const unlockedChars: string[] = [];
      for (const c of CHARACTERS) {
        if (c.unlockLevel <= after && !next.unlocked.includes(c.id)) {
          next.unlocked.push(c.id);
          if (c.unlockLevel > 1 || prof.unlocked.includes(c.id) === false) unlockedChars.push(c.id);
        }
      }
      if (after > before) next.unlocked = [...new Set(next.unlocked.concat(CHARACTERS.filter((c) => c.unlockLevel <= after).map((c) => c.id)))];
      saveProfile(next);
      const tier = tierForRating(next.rating);
      return {
        playerId: p.id,
        name: p.name,
        charId: p.charId,
        points: score,
        xp,
        coins,
        ratingDelta,
        tier: tier.name,
        tierColor: tier.color,
        level: after,
        levelUp: after > before,
        unlockedChars: unlockedChars.filter((c) => CHARACTERS.find((x) => x.id === c)?.unlockLevel !== 1 || true),
        streak: p.streak,
      };
    });
    setResults(res.sort((a, b) => b.points - a.points));
    setNight(null);
    setScreen("results");
    sfx.finish();
  };

  const float = (emoji: string, x?: number, y?: number) => {
    const id = ++floaterId.current;
    const f: Floater = {
      id,
      x: x ?? 10 + Math.random() * 80,
      y: y ?? 30 + Math.random() * 50,
      emoji,
    };
    setFloaters((prev) => [...prev.slice(-24), f]);
    window.setTimeout(() => setFloaters((prev) => prev.filter((q) => q.id !== id)), 1500);
  };

  const announce = (title: string, sub?: string, color?: string) => {
    const id = ++announceId.current;
    setAnnounceMsg({ id, title, sub, color });
    window.setTimeout(() => setAnnounceMsg((m) => (m && m.id === id ? null : m)), 1700);
  };

  return (
    <Ctx.Provider
      value={{
        players,
        settings,
        night,
        screen,
        results,
        roomCode,
        floaters,
        announceMsg,
        setPlayers,
        setSettings,
        regenCode,
        goHub,
        goRoom,
        startNight,
        nextRound,
        addPoints,
        awardRound,
        trackStat,
        endNight,
        float,
        announce,
        eliminate,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export { CHALLENGE_POOL };
