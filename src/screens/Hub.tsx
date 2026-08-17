import { useMemo, useState } from "react";
import { MODES, useParty, type ModeId } from "../store";
import { CHARACTERS, charById, BOT_NAMES } from "../data/characters";
import {
  getProfile,
  saveProfile,
  levelFromXp,
  xpForLevel,
  titleForLevel,
  tierForRating,
  topProfiles,
  getDailies,
  isClaimed,
  claimDaily,
  type Profile,
} from "../lib/storage";
import { CharSprite, FloatingBackdrop, SectionTitle } from "../components/ui";
import { sfx } from "../lib/sound";

let botId = 0;
const uid = () => `bot${Date.now().toString(36)}${(botId++).toString(36)}`;

export default function Hub() {
  const { players, setPlayers, setSettings, goRoom, announce, float } = useParty();
  const me = players[0];
  const [profile, setProfile] = useState<Profile>(() => getProfile(me.name));
  const [, forceTick] = useState(0);

  const level = levelFromXp(profile.xp);
  const nextXp = xpForLevel(level + 1);
  const prevXp = xpForLevel(level);
  const xpPct = Math.min(100, Math.round(((profile.xp - prevXp) / Math.max(1, nextXp - prevXp)) * 100));
  const tier = tierForRating(profile.rating);
  const dailies = useMemo(() => getDailies(), []);

  const feed = useMemo(() => {
    const names = topProfiles(5).map((p) => p.name);
    const extras = ["Nugget", "GlitterBomb", "TurboNana", "PickleQueen", "Zesty"];
    const pool = [...new Set([...names, ...extras])];
    return Array.from({ length: 10 }, (_, i) => {
      const n = pool[i % pool.length];
      const pts = 120 + ((i * 97) % 480);
      const mode = MODES[i % MODES.length];
      return `${mode.emoji} ${n} crushed ${mode.name} · +${pts} pts`;
    });
  }, []);

  const updateProfile = (patch: Partial<Profile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    saveProfile(next);
  };

  const rename = (name: string) => {
    const clean = name.trim() || "You";
    const prof = getProfile(clean);
    setProfile(prof);
    setPlayers((ps) => ps.map((p, i) => (i === 0 ? { ...p, name: clean, charId: prof.charId } : p)));
    saveProfile(prof);
  };

  const pickChar = (id: string) => {
    sfx.pop();
    updateProfile({ charId: id });
    setPlayers((ps) => ps.map((p, i) => (i === 0 ? { ...p, charId: id } : p)));
  };

  const buyChar = (id: string) => {
    if (profile.coins < 400) {
      sfx.buzz();
      announce("NOT ENOUGH COINS", "Win games to earn 🪙", "#ff4d4d");
      return;
    }
    sfx.coin();
    updateProfile({ coins: profile.coins - 400, unlocked: [...profile.unlocked, id] });
    announce(`${charById(id).emoji} ${charById(id).name} UNLOCKED!`, "Check the roster 👇", "#b8ff29");
  };

  const claim = (id: string) => {
    claimDaily(id);
    updateProfile({ coins: profile.coins + 150 });
    sfx.coin();
    float("🪙");
    forceTick((v) => v + 1);
  };

  const launchMode = (modes: ModeId[], rounds: number) => {
    setSettings((s) => ({ ...s, modes, rounds }));
    goRoom();
  };

  const quickMatch = () => {
    sfx.spin();
    const shuffled = [...BOT_NAMES].sort(() => Math.random() - 0.5);
    const botChars = CHARACTERS.filter((c) => c.unlockLevel <= 3);
    const bots = shuffled.slice(0, 3).map((n, i) => ({
      id: uid(),
      name: n,
      charId: botChars[(i * 3) % botChars.length].id,
      isBot: true,
      score: 0,
      streak: 0,
      alive: true,
    }));
    setPlayers((ps) => [ps[0], ...bots]);
    setSettings((s) => ({ ...s, modes: [...s.modes].sort(() => Math.random() - 0.5), rounds: 6 }));
    announce("MATCH FOUND!", "3 rivals joined the lobby", "#23e5ff");
    window.setTimeout(goRoom, 900);
  };

  const unlockedIds = [...new Set([...profile.unlocked, ...CHARACTERS.filter((c) => c.unlockLevel <= level).map((c) => c.id)])];

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-6">
      <FloatingBackdrop />

      {/* Header */}
      <header className="relative flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-sm tracking-[0.3em] text-[#23e5ff]">SEASON 1 — CHAOS CITY 🌆</p>
          <h1 className="font-display leading-none text-white">
            <span className="block text-6xl text-[#ff3d81] drop-shadow-[0_5px_0_rgba(179,19,79,0.9)] sm:text-8xl">PARTY</span>
            <span className="block text-6xl text-[#b8ff29] drop-shadow-[0_5px_0_rgba(111,170,0,0.9)] sm:text-8xl">CHAOS</span>
          </h1>
          <p className="mt-2 max-w-md font-semibold text-[#c9b8e8]">
            One phone. Up to 8 players. Truths, dares, imposters, brawls and pure betrayal. 🎉
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" className="btn btn-candy rounded-full px-8 py-3 text-xl" onClick={quickMatch}>
            ⚡ QUICK MATCH
          </button>
          <button
            type="button"
            className="btn btn-violet rounded-full px-8 py-3 text-lg"
            onClick={() => {
              setSettings((s) => ({ ...s, modes: ["truth", "imposter", "xo", "rush", "fight", "mlt"], rounds: 6 }));
              goRoom();
            }}
          >
            🎛️ CUSTOM NIGHT
          </button>
        </div>
      </header>

      {/* Live feed ticker */}
      <div className="relative z-10 mt-6 overflow-hidden rounded-full border-2 border-[#341a5e] bg-[#12081f] py-1.5">
        <div className="ticker-track">
          {[0, 1].map((h) => (
            <div key={h} className="flex shrink-0">
              {feed.map((f, i) => (
                <span key={`${h}-${i}`} className="font-display mx-5 whitespace-nowrap text-xs text-[#8d7bb5]">
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#b8ff29]" />
                  {f}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-6 grid gap-5 lg:grid-cols-[340px_1fr]">
        {/* ————— Left column: identity ————— */}
        <div className="flex flex-col gap-5">
          {/* Profile card */}
          <section className="card relative overflow-hidden p-5">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#ff3d81]/20 blur-2xl" />
            <div className="flex items-center gap-4">
              <CharSprite charId={me.charId} size={86} anim="dance" ring={tier.color} />
              <div className="min-w-0 flex-1">
                <input
                  className="input-ink w-full px-3 py-1.5 font-display text-lg"
                  defaultValue={me.name}
                  maxLength={12}
                  onBlur={(e) => rename(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                  aria-label="Your name"
                />
                <p className="font-display mt-1 text-xs text-[#23e5ff]">
                  LVL {level} · {titleForLevel(level).toUpperCase()}
                </p>
                <p className="text-xs font-bold" style={{ color: tier.color }}>
                  ⭐ {tier.name} · {profile.rating}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-[11px] font-bold text-[#8d7bb5]">
                <span>XP {profile.xp}</span>
                <span>NEXT {nextXp}</span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-black/40 bg-black/40">
                <div className="barber h-full bg-[#9b5cff]" style={{ width: `${xpPct}%` }} />
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <span className="chip flex-1 px-3 py-1.5 text-center font-display text-sm text-[#ffd23f]">🪙 {profile.coins}</span>
              <span className="chip flex-1 px-3 py-1.5 text-center font-display text-sm text-[#b8ff29]">🏆 {profile.wins} wins</span>
            </div>
          </section>

          {/* Character roster */}
          <section className="card p-5">
            <SectionTitle emoji="🎭">YOUR ROSTER</SectionTitle>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {CHARACTERS.map((c) => {
                const owned = unlockedIds.includes(c.id);
                const active = me.charId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => (owned ? pickChar(c.id) : buyChar(c.id))}
                    title={owned ? c.name : `${c.name} — ${c.unlockLevel > level ? `unlocks at LVL ${c.unlockLevel}` : "400 coins"}`}
                    className={`relative flex flex-col items-center gap-1 rounded-2xl border-2 p-1.5 transition hover:-rotate-3 hover:scale-110 ${
                      active ? "border-[#b8ff29] bg-[#b8ff29]/10" : "border-[#341a5e] bg-[#12081f]"
                    } ${owned ? "" : "opacity-60"}`}
                  >
                    <span className={`text-2xl ${owned ? "" : "grayscale"}`}>{c.emoji}</span>
                    <span className="font-display text-[8px] leading-none text-[#8d7bb5]">{owned ? c.name : c.unlockLevel > level ? `LVL ${c.unlockLevel}` : "🪙400"}</span>
                    {active && <span className="absolute -right-1 -top-1 text-xs">✅</span>}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] font-semibold text-[#8d7bb5]">Tap a locked fighter to buy it with coins (or level up).</p>
          </section>

          {/* Daily challenges */}
          <section className="card p-5">
            <SectionTitle emoji="📅">DAILY CHALLENGES</SectionTitle>
            <ul className="mt-3 space-y-2">
              {dailies.map((d) => {
                const val = profile[d.stat] ?? 0;
                const done = val >= d.target;
                const claimed = isClaimed(d.id);
                return (
                  <li key={d.id} className="flex items-center gap-3 rounded-xl border-2 border-[#341a5e] bg-[#12081f] p-2.5">
                    <span className="text-xl">{done ? "✅" : "🎯"}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#fff3e4]">{d.text}</p>
                      <p className="text-[11px] font-semibold text-[#8d7bb5]">
                        {Math.min(val, d.target)}/{d.target} · reward 🪙 {d.reward}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!done || claimed}
                      onClick={() => claim(d.id)}
                      className="btn btn-yellow rounded-full px-3 py-1.5 text-xs"
                    >
                      {claimed ? "DONE" : "CLAIM"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Leaderboard */}
          <section className="card p-5">
            <SectionTitle emoji="🏆">ALL-TIME LEGENDS</SectionTitle>
            <ul className="mt-3 space-y-1.5">
              {topProfiles(6).map((p, i) => {
                const t = tierForRating(p.rating);
                return (
                  <li key={p.name} className="flex items-center gap-2 rounded-lg px-2 py-1 odd:bg-white/5">
                    <span className="font-display w-5 text-sm text-[#8d7bb5]">{i + 1}</span>
                    <CharSprite charId={p.charId} size={28} anim="none" />
                    <span className="font-display flex-1 truncate text-sm text-white">{p.name}</span>
                    <span className="font-display text-xs" style={{ color: t.color }}>{t.name}</span>
                    <span className="font-display text-xs text-[#b8ff29]">{p.rating}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* ————— Right column: the party floor ————— */}
        <div className="flex flex-col gap-5">
          <section className="card p-5">
            <SectionTitle emoji="🕹️">THE PARTY FLOOR — pick your poison</SectionTitle>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
              {MODES.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    sfx.whoosh();
                    launchMode([m.id], m.id === "truth" ? 6 : 3);
                  }}
                  className={`group relative overflow-hidden rounded-2xl border-3 p-4 text-left transition hover:-translate-y-1 hover:rotate-1 ${
                    i === 0 ? "col-span-2 md:col-span-1 md:row-span-2" : ""
                  }`}
                  style={{ borderColor: m.color, background: `linear-gradient(160deg, ${m.color}26, #12081f 70%)`, borderWidth: 3 }}
                >
                  <span className={`block ${i === 0 ? "text-6xl" : "text-4xl"} transition group-hover:scale-125 group-hover:-rotate-12`}>{m.emoji}</span>
                  <span className="font-display mt-2 block text-lg leading-tight" style={{ color: m.color }}>
                    {m.name.toUpperCase()}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-[#c9b8e8]">{m.desc}</span>
                  <span className="chip font-display absolute right-2 top-2 px-2 py-0.5 text-[10px] text-[#8d7bb5]">
                    {m.minPlayers}+ PLAYERS
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => launchMode(["truth", "imposter", "xo", "rush", "fight", "mlt"], 6)}
                className="group relative col-span-2 overflow-hidden rounded-2xl border-3 border-[#ff3d81] p-4 text-left transition hover:-translate-y-1 hover:-rotate-1 md:col-span-3"
                style={{ borderWidth: 3, background: "linear-gradient(120deg, rgba(255,61,129,0.25), rgba(155,92,255,0.2), rgba(35,229,255,0.18))" }}
              >
                <span className="flex items-center gap-4">
                  <span className="anim-wobble text-5xl">🌪️</span>
                  <span>
                    <span className="font-display block text-2xl text-white">FRIENDS CHAOS NIGHT</span>
                    <span className="block text-sm font-semibold text-[#c9b8e8]">
                      All 6 modes, shuffled, back-to-back. Highest score becomes the <b className="text-[#ffd23f]">PARTY KING 👑</b>.
                    </span>
                  </span>
                </span>
              </button>
            </div>
          </section>

          {/* Ranked strip */}
          <section className="card flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="font-display text-lg text-[#ffd23f]">RANKED LADDER 🪜</p>
              <p className="text-sm font-semibold text-[#8d7bb5]">
                Win rating in ranked nights. Climb from <b style={{ color: "#c89b6d" }}>Bronze</b> all the way to{" "}
                <b className="text-[#b8ff29]">Chaos Champion</b>.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Master", "GM", "Champion"].map((t, i) => (
                <span key={t} className="chip font-display px-2 py-1 text-[10px]" style={{ color: ["#c89b6d", "#c9d1e3", "#ffd23f", "#23e5ff", "#9b5cff", "#ff3d81", "#ff8a3d", "#b8ff29"][i] }}>
                  {t}
                </span>
              ))}
            </div>
          </section>

          {/* How it works */}
          <section className="card p-5">
            <SectionTitle emoji="🔁">THE LOOP</SectionTitle>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {["Join", "Pick a mode", "Bet & play", "Laugh / betray", "Earn XP", "Level up", "Flex in the lobby", "Repeat"].map((s, i, arr) => (
                <span key={s} className="flex items-center gap-2">
                  <span className="chip font-display px-3 py-1.5 text-xs text-[#fff3e4]">{s}</span>
                  {i < arr.length - 1 && <span className="text-[#ff3d81]">→</span>}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
