import { useState } from "react";
import { MODES, useParty, type ModeId, type Player } from "../store";
import { CHARACTERS, BOT_NAMES } from "../data/characters";
import { CharSprite, SectionTitle, FloatingBackdrop } from "../components/ui";
import { sfx } from "../lib/sound";

let botCounter = 100;
const uid = () => `b${Date.now().toString(36)}${(botCounter++).toString(36)}`;

export default function LobbyRoom() {
  const { players, setPlayers, settings, setSettings, roomCode, regenCode, goHub, startNight, announce, float } = useParty();
  const [copied, setCopied] = useState(false);

  const addHuman = () => {
    if (players.length >= 8) return;
    sfx.pop();
    const taken = players.map((p) => p.name.toLowerCase());
    const base = ["Alex", "Sam", "Rio", "Max", "Lou", "Kai", "Mia", "Zed"];
    const name = base.find((n) => !taken.includes(n.toLowerCase())) ?? `Player${players.length + 1}`;
    const charId = CHARACTERS[(players.length * 2 + 1) % CHARACTERS.length].id;
    setPlayers((ps) => [...ps, { id: uid(), name, charId, isBot: false, score: 0, streak: 0, alive: true }]);
  };

  const addBot = () => {
    if (players.length >= 8) return;
    sfx.whoosh();
    const taken = players.map((p) => p.name.toLowerCase());
    const name = BOT_NAMES.find((n) => !taken.includes(n.toLowerCase())) ?? `Bot${players.length}`;
    const charId = CHARACTERS[Math.floor(Math.random() * 6)].id;
    setPlayers((ps) => [...ps, { id: uid(), name, charId, isBot: true, score: 0, streak: 0, alive: true }]);
    float("🤖");
  };

  const remove = (id: string) => setPlayers((ps) => ps.filter((p) => p.id !== id || ps.indexOf(p) === 0));

  const patch = (id: string, p: Partial<Player>) => setPlayers((ps) => ps.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const toggleMode = (m: ModeId) => {
    sfx.click();
    setSettings((s) => {
      const has = s.modes.includes(m);
      const modes = has ? s.modes.filter((x) => x !== m) : [...s.modes, m];
      return { ...s, modes };
    });
  };

  const minPlayers = Math.max(2, ...settings.modes.map((m) => MODES.find((x) => x.id === m)?.minPlayers ?? 2));
  const canStart = players.length >= minPlayers && settings.modes.length > 0;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?room=${roomCode}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <div className="relative z-10 mx-auto max-w-5xl px-4 pb-16 pt-6">
      <FloatingBackdrop />

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-sm tracking-[0.3em] text-[#23e5ff]">PRIVATE ROOM</p>
          <h1 className="font-display text-4xl text-white sm:text-5xl">THE LOBBY 🎪</h1>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={goHub} className="btn btn-dark rounded-full px-4 py-2 text-sm">
            ← HUB
          </button>
        </div>
      </header>

      {/* Room code */}
      <div className="card-cream anim-pop mt-5 flex flex-wrap items-center justify-between gap-3 p-4" style={{ transform: "rotate(-0.6deg)" }}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">🔑</span>
          <div>
            <p className="text-xs font-bold text-[#6b5a7a]">ROOM CODE — friends on this device just grab a slot 👇</p>
            <p className="font-display text-3xl tracking-[0.35em] text-[#170a2e]">{roomCode}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-yellow rounded-full px-4 py-2 text-sm" onClick={copyCode}>
            {copied ? "COPIED! ✅" : "COPY LINK 🔗"}
          </button>
          <button type="button" className="btn btn-dark rounded-full px-4 py-2 text-sm" onClick={() => { regenCode(); sfx.click(); }}>
            🔄 NEW
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
        {/* Players */}
        <section className="card p-5">
          <SectionTitle emoji="👥">PLAYERS ({players.length}/8)</SectionTitle>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {players.map((p, idx) => (
              <div key={p.id} className="anim-pop flex items-center gap-3 rounded-2xl border-2 border-[#341a5e] bg-[#12081f] p-3" style={{ animationDelay: `${idx * 0.05}s` }}>
                <CharSprite charId={p.charId} size={56} anim={p.isBot ? "idle" : "dance"} />
                <div className="min-w-0 flex-1">
                  <input
                    className="input-ink w-full px-2 py-1 font-display text-sm"
                    value={p.name}
                    maxLength={12}
                    onChange={(e) => patch(p.id, { name: e.target.value.replace(/[^\w' -]/g, "") })}
                    aria-label={`Player ${idx + 1} name`}
                  />
                  <div className="mt-1.5 flex items-center gap-1 overflow-x-auto pb-0.5">
                    {CHARACTERS.filter((c) => c.unlockLevel <= 6).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => { patch(p.id, { charId: c.id }); sfx.click(); }}
                        className={`rounded-full border-2 p-0.5 text-lg transition hover:scale-125 ${
                          p.charId === c.id ? "border-[#b8ff29] bg-[#b8ff29]/15" : "border-transparent opacity-50 hover:opacity-100"
                        }`}
                        title={c.name}
                      >
                        {c.emoji}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <span className={`chip font-display px-2 py-0.5 text-[9px] ${p.isBot ? "text-[#23e5ff]" : "text-[#b8ff29]"}`}>
                    {p.isBot ? "🤖 BOT" : "👤 YOU"}
                  </span>
                  {idx > 0 && (
                    <button type="button" onClick={() => remove(p.id)} className="text-xs text-[#8d7bb5] hover:text-[#ff4d4d]" aria-label={`Remove ${p.name}`}>
                      ✕ kick
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-lime rounded-full px-5 py-2.5 text-base" onClick={addHuman} disabled={players.length >= 8}>
              ➕ ADD FRIEND
            </button>
            <button type="button" className="btn btn-cyan rounded-full px-5 py-2.5 text-base" onClick={addBot} disabled={players.length >= 8}>
              🤖 ADD BOT
            </button>
            <p className="ml-1 self-center text-xs font-semibold text-[#8d7bb5]">Pass-the-phone multiplayer — everyone plays on this device.</p>
          </div>
        </section>

        {/* Settings */}
        <section className="card p-5">
          <SectionTitle emoji="🎛️">NIGHT SETTINGS</SectionTitle>
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-[#c9b8e8]">
                <span>ROUNDS</span><span className="font-display text-[#ffd23f]">{settings.rounds}</span>
              </div>
              <input type="range" min={3} max={20} value={settings.rounds} onChange={(e) => setSettings((s) => ({ ...s, rounds: +e.target.value }))} className="w-full accent-[#ff3d81]" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold text-[#c9b8e8]">
                <span>TIME PER ROUND</span><span className="font-display text-[#ffd23f]">{settings.timer}s</span>
              </div>
              <input type="range" min={15} max={120} step={5} value={settings.timer} onChange={(e) => setSettings((s) => ({ ...s, timer: +e.target.value }))} className="w-full accent-[#23e5ff]" />
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold text-[#c9b8e8]">
                <span>DIFFICULTY</span>
                <span className="font-display text-[#ffd23f]">{["😇 Easy", "🙂 Normal", "😈 Spicy", "🔥 Savage", "💀 Extreme"][settings.difficulty - 1]}</span>
              </div>
              <input type="range" min={1} max={5} value={settings.difficulty} onChange={(e) => setSettings((s) => ({ ...s, difficulty: +e.target.value }))} className="w-full accent-[#ffd23f]" />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-bold text-[#c9b8e8]">GAME MODES</p>
              <div className="grid grid-cols-3 gap-1.5">
                {MODES.map((m) => {
                  const on = settings.modes.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMode(m.id)}
                      className={`rounded-xl border-2 px-2 py-2 text-center transition ${on ? "bg-white/10" : "border-dashed opacity-40"}`}
                      style={{ borderColor: m.color }}
                    >
                      <span className="block text-xl">{m.emoji}</span>
                      <span className="font-display block text-[9px]" style={{ color: m.color }}>{m.name.toUpperCase()}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#341a5e] bg-[#12081f] p-2.5">
                <input type="checkbox" checked={settings.powerUps} onChange={(e) => setSettings((s) => ({ ...s, powerUps: e.target.checked }))} className="h-4 w-4 accent-[#b8ff29]" />
                <span className="text-xs font-bold text-[#c9b8e8]">⚡ Power-ups</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#341a5e] bg-[#12081f] p-2.5">
                <input type="checkbox" checked={settings.ranked} onChange={(e) => setSettings((s) => ({ ...s, ranked: e.target.checked }))} className="h-4 w-4 accent-[#ffd23f]" />
                <span className="text-xs font-bold text-[#c9b8e8]">🪜 Ranked</span>
              </label>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-bold text-[#c9b8e8]">IMPOSTER VARIANT</p>
              <div className="grid grid-cols-3 gap-1.5">
                {([["classic", "1 Imposter"], ["double", "Double"], ["reverse", "Reverse"]] as const).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => { setSettings((s) => ({ ...s, imposterMode: id })); sfx.click(); }}
                    className={`rounded-xl border-2 px-2 py-1.5 font-display text-[10px] transition ${
                      settings.imposterMode === id ? "border-[#9b5cff] bg-[#9b5cff]/20 text-white" : "border-[#341a5e] text-[#8d7bb5]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Start */}
      <div className="mt-8 flex flex-col items-center gap-2">
        {!canStart && (
          <p className="font-display text-sm text-[#ff8a3d]">
            {settings.modes.length === 0 ? "Pick at least one game mode!" : `Need at least ${minPlayers} players for these modes`}
          </p>
        )}
        <button
          type="button"
          disabled={!canStart}
          onClick={() => {
            announce("LET'S GOOO! 🚀", `${settings.rounds} rounds of pure chaos`, "#b8ff29");
            window.setTimeout(startNight, 800);
          }}
          className={`btn rounded-full px-14 py-5 text-3xl ${canStart ? "btn-candy" : "btn-dark"}`}
        >
          🚀 START THE NIGHT
        </button>
      </div>
    </div>
  );
}
