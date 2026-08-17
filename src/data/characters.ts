export interface CharacterDef {
  id: string;
  name: string;
  emoji: string;
  color: string;
  special: { name: string; emoji: string; desc: string };
  taunt: string;
  unlockLevel: number;
}

export const CHARACTERS: CharacterDef[] = [
  { id: "chicken", name: "Nugget", emoji: "🐔", color: "#ffd23f", special: { name: "Angry Chicken", emoji: "🌪️", desc: "Goes berserk: +3 damage next hit" }, taunt: "BWKAWKAWKAA!", unlockLevel: 1 },
  { id: "potato", name: "Spud", emoji: "🥔", color: "#c89b6d", special: { name: "Potato Bomb", emoji: "💥", desc: "Explosive spud: 4 damage, unavoidable" }, taunt: "I'm a couch potato of DOOM.", unlockLevel: 1 },
  { id: "penguin", name: "Waddles", emoji: "🐧", color: "#23e5ff", special: { name: "Ice Slide", emoji: "🧊", desc: "Slides in: 3 damage + skip enemy turn" }, taunt: "Cool birds don't look at explosions.", unlockLevel: 1 },
  { id: "robot", name: "Bolt", emoji: "🤖", color: "#9b5cff", special: { name: "EMP Blast", emoji: "⚡", desc: "Zaps enemy: they lose their next block" }, taunt: "Beep boop. Your defeat has been scheduled.", unlockLevel: 1 },
  { id: "cat", name: "Mittens", emoji: "🐱", color: "#ff8a3d", special: { name: "Nine Lives", emoji: "✨", desc: "Heals 4 HP once per match" }, taunt: "I've already won. I napped.", unlockLevel: 1 },
  { id: "alien", name: "Zorp", emoji: "👽", color: "#b8ff29", special: { name: "Gravity Flip", emoji: "🛸", desc: "Enemy floats away: -2 damage on their next hit" }, taunt: "Take me to your loser.", unlockLevel: 1 },
  { id: "duck", name: "Quackers", emoji: "🦆", color: "#23e5ff", special: { name: "Bread Storm", emoji: "🍞", desc: "Carb hurricane: 3 damage" }, taunt: "Quack quack, baby.", unlockLevel: 2 },
  { id: "frog", name: "Ribbit", emoji: "🐸", color: "#b8ff29", special: { name: "Tongue Slap", emoji: "👅", desc: "Slaps from afar: 3 damage, ignores block half" }, taunt: "Ribbit... ribBITCH.", unlockLevel: 2 },
  { id: "skeleton", name: "Bones", emoji: "💀", color: "#fff3e4", special: { name: "Rattle Scare", emoji: "🦴", desc: "Terrifies enemy: they lose 2 damage next hit" }, taunt: "I've got no body to fight... except yours.", unlockLevel: 3 },
  { id: "banana", name: "Sir Banana", emoji: "🍌", color: "#ffd23f", special: { name: "Slip Trap", emoji: "🛝", desc: "Enemy slips: 2 damage + skip their turn" }, taunt: "Appealing, aren't I?", unlockLevel: 4 },
  { id: "wizard", name: "Gando", emoji: "🧙", color: "#9b5cff", special: { name: "Spell Fumble", emoji: "🔮", desc: "Random chaos: heal 3 OR deal 5" }, taunt: "I cast... whatever this is.", unlockLevel: 5 },
  { id: "octopus", name: "Inkwell", emoji: "🐙", color: "#ff3d81", special: { name: "Ink Cloud", emoji: "🌫️", desc: "Blinds enemy: their next attack may miss" }, taunt: "Eight arms, zero mercy.", unlockLevel: 6 },
  { id: "rex", name: "Lil' Rex", emoji: "🦖", color: "#b8ff29", special: { name: "Tiny Arms", emoji: "🤏", desc: "Fails adorably... then bites for 5" }, taunt: "Rawr means rawr.", unlockLevel: 8 },
  { id: "pizza", name: "Slice", emoji: "🍕", color: "#ff8a3d", special: { name: "Cheese Pull", emoji: "🧀", desc: "Stretchy trap: 3 damage + heal 1" }, taunt: "You wanna pizza me?", unlockLevel: 10 },
];

export const charById = (id: string): CharacterDef =>
  CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];

export const BOT_NAMES = [
  "ChaosCarl", "GlitterBomb", "SirLaggs", "TurboNana", "DJ Waffles",
  "PickleQueen", "BigMoose", "Noodle", "CaptainCringe", "Zesty",
];
