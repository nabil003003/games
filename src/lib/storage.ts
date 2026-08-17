export interface Profile {
  name: string;
  charId: string;
  xp: number;
  coins: number;
  rating: number;
  wins: number;
  games: number;
  dares: number;
  imposterWins: number;
  fightWins: number;
  bigScores: number;
  unlocked: string[];
}

const KEY = "party_chaos_profiles_v1";
const DAILY_KEY = "party_chaos_daily_v1";

export const LEVEL_TITLES: [number, string][] = [
  [1, "Newbie"],
  [5, "Rookie"],
  [10, "Challenger"],
  [20, "Party Master"],
  [35, "Chaos Lord"],
  [60, "Legend"],
  [100, "Myth"],
];

export const xpForLevel = (level: number) => 50 * (level - 1) * (level - 1);

export const levelFromXp = (xp: number) => Math.floor(Math.sqrt(xp / 50)) + 1;

export const titleForLevel = (level: number) => {
  let t = "Newbie";
  for (const [lv, name] of LEVEL_TITLES) if (level >= lv) t = name;
  return t;
};

export const TIER_THRESHOLDS: [number, string, string][] = [
  [0, "Bronze", "#c89b6d"],
  [1100, "Silver", "#c9d1e3"],
  [1300, "Gold", "#ffd23f"],
  [1500, "Platinum", "#23e5ff"],
  [1700, "Diamond", "#9b5cff"],
  [1900, "Master", "#ff3d81"],
  [2100, "Grandmaster", "#ff8a3d"],
  [2300, "Chaos Champion", "#b8ff29"],
];

export const tierForRating = (rating: number) => {
  let t = TIER_THRESHOLDS[0];
  for (const th of TIER_THRESHOLDS) if (rating >= th[0]) t = th;
  return { name: t[1], color: t[2] };
};

function loadAll(): Record<string, Profile> {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, Profile>) : {};
  } catch {
    return {};
  }
}

function saveAll(all: Record<string, Profile>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage full/blocked — play on without persistence */
  }
}

export function getProfile(name: string): Profile {
  const all = loadAll();
  const key = name.toLowerCase();
  return (
    all[key] ?? {
      name,
      charId: "chicken",
      xp: 0,
      coins: 100,
      rating: 1000,
      wins: 0,
      games: 0,
      dares: 0,
      imposterWins: 0,
      fightWins: 0,
      bigScores: 0,
      unlocked: [],
    }
  );
}

export function saveProfile(p: Profile) {
  const all = loadAll();
  all[p.name.toLowerCase()] = p;
  saveAll(all);
}

export function topProfiles(limit = 6): Profile[] {
  return Object.values(loadAll())
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}

/* ————— Daily challenges ————— */

export interface DailyChallenge {
  id: string;
  text: string;
  target: number;
  stat: keyof Pick<Profile, "games" | "wins" | "dares" | "imposterWins" | "fightWins" | "bigScores">;
  reward: number;
}

const CHALLENGE_POOL: Omit<DailyChallenge, "reward">[] = [
  { id: "play3", text: "Play 3 games", target: 3, stat: "games" },
  { id: "win1", text: "Win a game", target: 1, stat: "wins" },
  { id: "dare2", text: "Complete 2 dares", target: 2, stat: "dares" },
  { id: "imp1", text: "Catch an imposter (or be one and survive)", target: 1, stat: "imposterWins" },
  { id: "fight1", text: "Win a fight", target: 1, stat: "fightWins" },
  { id: "big500", text: "Score 500+ points in one night", target: 1, stat: "bigScores" },
];

interface DailyState {
  date: string;
  ids: string[];
  claimed: string[];
}

const today = () => new Date().toISOString().slice(0, 10);

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function getDailies(): DailyChallenge[] {
  let state: DailyState | null = null;
  try {
    const raw = localStorage.getItem(DAILY_KEY);
    state = raw ? (JSON.parse(raw) as DailyState) : null;
  } catch {
    state = null;
  }
  if (!state || state.date !== today()) {
    state = { date: today(), ids: shuffle(CHALLENGE_POOL).slice(0, 3).map((c) => c.id), claimed: [] };
    try {
      localStorage.setItem(DAILY_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }
  const s = state;
  return CHALLENGE_POOL.filter((c) => s.ids.includes(c.id)).map((c) => ({ ...c, reward: 150 }));
}

export function isClaimed(id: string): boolean {
  try {
    const raw = localStorage.getItem(DAILY_KEY);
    const state = raw ? (JSON.parse(raw) as DailyState) : null;
    return !!state && state.date === today() && state.claimed.includes(id);
  } catch {
    return false;
  }
}

export function claimDaily(id: string) {
  try {
    const raw = localStorage.getItem(DAILY_KEY);
    const state = raw ? (JSON.parse(raw) as DailyState) : null;
    if (state && state.date === today() && !state.claimed.includes(id)) {
      state.claimed.push(id);
      localStorage.setItem(DAILY_KEY, JSON.stringify(state));
    }
  } catch {
    /* ignore */
  }
}

export { CHALLENGE_POOL };
