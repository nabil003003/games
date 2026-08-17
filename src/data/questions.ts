export interface LevelDef {
  name: string;
  emoji: string;
  tagline: string;
  color: string;
}

export interface QuestionDef {
  level: number; // index in LEVELS
  text: string; // {partner} = name of the one who started the game
  hint: string;
  burst: string[]; // emojis fired on YES
  ouiMsgs: string[];
  nonMsgs: string[];
}

export const LEVELS: LevelDef[] = [
  {
    name: "Cute Warm-Up",
    emoji: "🐣",
    tagline: "Easy questions, soft little hearts.",
    color: "#ff7eb6",
  },
  {
    name: "Funny Business",
    emoji: "😂",
    tagline: "Smiling is mandatory.",
    color: "#ffb84c",
  },
  {
    name: "Getting Spicy",
    emoji: "🌶️",
    tagline: "The confessions begin…",
    color: "#ff5d5d",
  },
  {
    name: "Awkward Zone",
    emoji: "🙈",
    tagline: "No judging. Well… almost no judging.",
    color: "#2ec4b6",
  },
  {
    name: "All or Nothing",
    emoji: "💥",
    tagline: "The ultimate questions. No turning back.",
    color: "#ff2e63",
  },
];

export const QUESTIONS: QuestionDef[] = [
  // ——— Level 1 ———
  {
    level: 0,
    text: "Do you think about me at least 10 times a day?",
    hint: "The bare minimum, really.",
    burst: ["❤️", "💖", "✨", "💗"],
    ouiMsgs: ["Good! I think about you more like 100 times 💘", "Approved by the Ministry of Love ✅"],
    nonMsgs: ["WHAT?! Fine… noted 📝😤", "Heart malfunction detected, ignoring that one 🙃"],
  },
  {
    level: 0,
    text: "Do you think my smile brightens your day?",
    hint: "There is only one correct answer.",
    burst: ["😁", "☀️", "💛", "✨"],
    ouiMsgs: ["Obviously 😎✨", "That smile: a solar power plant ☀️"],
    nonMsgs: ["Please, you're just dazzled, that's all 😌", "Lie detected 🚨"],
  },
  {
    level: 0,
    text: "Will you give me a cuddle the moment this game is over?",
    hint: "Careful: this is a legally binding contract.",
    burst: ["🤗", "💞", "💗", "🥰"],
    ouiMsgs: ["Cuddle charged to 100% 🔋🤗", "Contract signed, kisses included 📜💋"],
    nonMsgs: ["Too late, the cuddle is already scheduled 🤗", "The No button just got fired 😤"],
  },

  // ——— Level 2 ———
  {
    level: 1,
    text: "Do you love me even more than pizza?",
    hint: "Answer with your heart, not your stomach 🍕",
    burst: ["🍕", "❤️", "🎉", "💛"],
    ouiMsgs: ["THE pizza?! Straight to the gold medal 🥇", "A blasphemy you can be proud of 🫡❤️"],
    nonMsgs: ["Pizza 🍕 before me?! Noted.", "Betrayal officially recorded 📝"],
  },
  {
    level: 1,
    text: "Do you admit that I ALWAYS pick better movies than you?",
    hint: "Facts are stubborn 🎬",
    burst: ["🎬", "🍿", "⭐", "😎"],
    ouiMsgs: ["Zero flops since me — proof 🎬✨", "Netflix can testify 🍿"],
    nonMsgs: ["Oh really? Shall we talk about «that» 3-hour movie? 🤨", "The ego has taken the mic 🎤"],
  },
  {
    level: 1,
    text: "Do you laugh at my jokes even when they're terrible?",
    hint: "Especially when they're terrible.",
    burst: ["😂", "🎤", "✨", "💛"],
    ouiMsgs: ["That's love: laughing in advance 😂", "My jokes > stand-up comedy, officially 🎤"],
    nonMsgs: ["They're funny AND free, by the way!", "Okay… no more jokes for 24 hours. Punishment 😌"],
  },

  // ——— Level 3 ———
  {
    level: 2,
    text: "Did you stalk my social media BEFORE our first date?",
    hint: "We all know… confess 🕵️",
    burst: ["🕵️", "💘", "🔥", "✨"],
    ouiMsgs: ["Certified official stalker 🕵️❤️", "Like everyone else, so what?! 😤"],
    nonMsgs: ["Liar! Your search history says otherwise 🤥", "Wow, such self-control 👏"],
  },
  {
    level: 2,
    text: "Have you ever stolen food from my plate after saying «I'm not hungry»?",
    hint: "Fries don't just vanish on their own 🍟",
    burst: ["🍟", "🔥", "❤️‍🔥", "😋"],
    ouiMsgs: ["CONFESSION, LIVE ON AIR! 🍟🚨", "Guilty but cute — we'll let it slide 😌"],
    nonMsgs: ["The fries are pressing charges 🍟⚖️", "The Food Court has been notified 👨‍⚖️"],
  },
  {
    level: 2,
    text: "Would you give me your LAST piece of chocolate?",
    hint: "The true test of generosity 🍫",
    burst: ["🍫", "🥹", "💘", "✨"],
    ouiMsgs: ["Patron saint of the Chocolate Factory 🍫✨", "This gesture is worth a thousand «I love you»s 🥹"],
    nonMsgs: ["The chocolate wins. A historic moment 🍫🏆", "This day will be remembered forever 🗓️"],
  },

  // ——— Level 4 ———
  {
    level: 3,
    text: "Did you ever rehearse in front of the mirror before talking to me?",
    hint: "Mirror, mirror on the wall… 🪞",
    burst: ["🪞", "🙈", "💖", "✨"],
    ouiMsgs: ["And it worked, admit it 😏🪞", "Dress rehearsal = guaranteed success 🎭"],
    nonMsgs: ["Raw talent, then… highly suspicious 🤨", "The mirror is ready to testify 🪞"],
  },
  {
    level: 3,
    text: "Have you ever looked at my phone «by accident»?",
    hint: "The most common accident in the world 📱",
    burst: ["📱", "🫣", "💖", "✨"],
    ouiMsgs: ["At least you're honest 📱😅", "FBI-level curiosity — love it 🕵️"],
    nonMsgs: ["The best-kept accident in the world 🤫", "Your self-control deserves an award 🏆"],
  },
  {
    level: 3,
    text: "Do you make the same weird noise as me when you laugh too hard?",
    hint: "We're becoming the same person, it's official 🫠",
    burst: ["🫠", "😂", "💖", "✨"],
    ouiMsgs: ["Full contamination. Is it serious, doctor? 🫠", "Officially merged 😂"],
    nonMsgs: ["Impossible, that noise is patented by ME 📜", "You do it in secret — we know 😏"],
  },

  // ——— Level 5 ———
  {
    level: 4,
    text: "Do you still find me gorgeous in the morning, BEFORE coffee?",
    hint: "Bedhead included.",
    burst: ["🌅", "❤️‍🔥", "✨", "🥱"],
    ouiMsgs: ["«Just woke up» version = collector's edition 🌅", "Coffee can go back to bed ☕"],
    nonMsgs: ["Coffee just earned a new fan ☕💔", "Clearly not a morning person 😤"],
  },
  {
    level: 4,
    text: "Are you ready to watch MY whole series without complaining?",
    hint: "Yes. Even the slow episodes.",
    burst: ["📺", "🏆", "❤️‍🔥", "🔥"],
    ouiMsgs: ["Hero of the year 🏆📺", "This sacrifice will be carved in stone 🗿"],
    nonMsgs: ["The couch will remember this refusal 🛋️", "Negotiations have broken down ❌📺"],
  },
  {
    level: 4,
    text: "In 50 years, will you still be here holding my hand?",
    hint: "The real question. The only one. ❤️",
    burst: ["💍", "♾️", "❤️", "✨", "🥹"],
    ouiMsgs: ["FOR LIFE 🥹💍", "50 years minimum — we aim for infinity ♾️❤️"],
    nonMsgs: ["Error 404: this No does not exist 😇"],
  },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;

/** The last question: the No button can NEVER be caught. */
export const FINAL_QUESTION_INDEX = TOTAL_QUESTIONS - 1;

export const DODGE_MSGS = [
  "Missed! 😝",
  "Too slow! 🏃💨",
  "The No got away! 😈",
  "So close! 🤏",
  "It's in great shape today…",
  "Nope nope nope!",
  "The No is scared of you 🙈",
  "Try again, for fun 😏",
  "It grew legs! 🦵",
  "No, no and NO again!",
];

export const FINAL_DODGE_MSGS = [
  "No?! To THAT question?! 😱",
  "The No button resigns ✋",
  "Even IT knows it's a YES 🥹",
  "It went to look for help 🏃",
  "Spoiler: it ends in YES 💍",
  "The No button is down for the count 😵",
];

export const COMIC_WORDS = ["OOPS!", "OH NO!", "SCANDAL!", "AUDACITY!", "OUCH!", "CHEATER!"];

export const GAGES = [
  "30 seconds of cuddling, timed ⏱️🤗",
  "A 5-minute massage, no negotiating 💆",
  "{answerer} picks the next movie… without complaining 🎬",
  "A forehead kiss every hour for 24 hours 😚",
  "Declare your love out loud, in song, right now 🎤",
  "Compliment the other one non-stop for 60 seconds 🥰",
  "Do your best (loving) impression of the other for 1 minute 🪞",
  "Prepare a surprise breakfast next time 🥐",
  "Say 3 reasons you love the other one, out loud 📜",
  "An improvised slow dance, even without music 🐢💃",
];

export interface Profile {
  title: string;
  emoji: string;
  color: string;
  msg: (asker: string, answerer: string, oui: number, non: number) => string;
}

export function getProfile(pct: number): Profile {
  if (pct >= 100)
    return {
      title: "Total Fusion",
      emoji: "💞",
      color: "#ff2e63",
      msg: (a, b, oui) =>
        `${b} said YES ${oui} times out of ${oui}, without the slightest hesitation. ${a}, you hit the jackpot: this heart is 100% yours — body, soul, fries included.`,
    };
  if (pct >= 75)
    return {
      title: "Partners in Crime",
      emoji: "💘",
      color: "#ff7eb6",
      msg: (a, b) =>
        `${b} is officially head over heels for ${a}, and that little smile while answering fooled no one. A couple that laughs together stays together — science says so (well, we say so).`,
    };
  if (pct >= 50)
    return {
      title: "Perfectly Balanced",
      emoji: "⚖️",
      color: "#ffb84c",
      msg: (a, b) =>
        `Neither too soppy nor too cheeky: ${a} and ${b} found the exact balance between tenderness and bad faith. That's what a lasting couple looks like.`,
    };
  if (pct >= 25)
    return {
      title: "The Teasers",
      emoji: "😏",
      color: "#2ec4b6",
      msg: (a, b) =>
        `${b} loves ${a}, but would rather swallow a lemon than admit it too fast. Behind every "No" hides a huge cuddle waiting to download.`,
    };
  return {
    title: "Official Rebels",
    emoji: "😈",
    color: "#ff5d5d",
    msg: (a, b) =>
      `${b} said No to almost everything… and ${a} still loves them, which is the greatest proof of love in the history of this game. The No button thanks you for this outstanding career.`,
  };
}

/* ————— Custom games & invite sessions ————— */

export interface GameSession {
  asker: string; // the one who wrote / sent the questions
  answerer: string; // the one answering
  questions: QuestionDef[];
  custom: boolean;
}

const GENERIC_BURST = ["❤️", "💖", "✨", "💘"];
const GENERIC_OUI = [
  "Love it! ❤️",
  "The heart says yes 💘",
  "Noted with love 📝💖",
];
const GENERIC_NON = [
  "Ouch. Noted 😤",
  "The No got away with it… this time 😈",
  "Bold. Very bold 🤨",
];

/** Build a full QuestionDef from a raw custom question (text + optional hint). */
export function makeCustomQuestion(
  text: string,
  hint: string | undefined,
  level: number,
): QuestionDef {
  return {
    level,
    text,
    hint: hint && hint.trim() ? hint.trim() : "Answer with your heart 💘",
    burst: GENERIC_BURST,
    ouiMsgs: GENERIC_OUI,
    nonMsgs: GENERIC_NON,
  };
}

/** Evenly spread n questions across 1–5 levels, always ending on the top level. */
export function assignLevels(n: number): { levelOf: number[]; numLevels: number } {
  const numLevels = n <= 0 ? 1 : Math.min(5, Math.max(1, Math.ceil(n / 3)));
  const levelOf = Array.from({ length: n }, (_, i) =>
    Math.min(numLevels - 1, Math.floor((i * numLevels) / n)),
  );
  return { levelOf, numLevels };
}

const CUSTOM_LEVEL_POOL: LevelDef[] = [
  { name: "Warm-Up", emoji: "🐣", tagline: "Easy does it.", color: "#ff7eb6" },
  { name: "Getting Fun", emoji: "😄", tagline: "Smiles are mandatory.", color: "#ffb84c" },
  { name: "Turning Up the Heat", emoji: "🔥", tagline: "Here it comes…", color: "#ff5d5d" },
  { name: "The Tricky Part", emoji: "😅", tagline: "No judging. Mostly.", color: "#2ec4b6" },
  { name: "The Big Finale", emoji: "💥", tagline: "Ultimate questions. No turning back.", color: "#ff2e63" },
];

/** Level definitions for a custom game with `numLevels` levels (always ends on the finale). */
export function customLevels(numLevels: number): LevelDef[] {
  if (numLevels <= 1)
    return [{ name: "Your Questions", emoji: "💘", tagline: "Written with love.", color: "#ff2e63" }];
  return CUSTOM_LEVEL_POOL.slice(CUSTOM_LEVEL_POOL.length - numLevels);
}

/** Build the ordered QuestionDef list (with levels assigned) for a custom game. */
export function buildCustomQuestions(
  raw: { t: string; h?: string }[],
): QuestionDef[] {
  const { levelOf } = assignLevels(raw.length);
  return raw.map((q, i) => makeCustomQuestion(q.t, q.h, levelOf[i]));
}
