/* ————— Truth or Dare ————— */

export interface TruthTier {
  id: string;
  label: string;
  emoji: string;
  points: number;
  color: string;
}

export const TRUTH_TIERS: TruthTier[] = [
  { id: "easy", label: "Easy", emoji: "🐣", points: 50, color: "#b8ff29" },
  { id: "funny", label: "Funny", emoji: "😂", points: 50, color: "#ffd23f" },
  { id: "random", label: "Random", emoji: "🎲", points: 60, color: "#23e5ff" },
  { id: "personal", label: "Personal", emoji: "🫵", points: 80, color: "#ff8a3d" },
  { id: "friendship", label: "Friendship", emoji: "🤝", points: 80, color: "#9b5cff" },
  { id: "embarrassing", label: "Embarrassing", emoji: "🙈", points: 100, color: "#ff3d81" },
  { id: "relationship", label: "Relationship", emoji: "💘", points: 100, color: "#ff3d81" },
  { id: "hard", label: "Hard", emoji: "🔥", points: 120, color: "#ff4d4d" },
  { id: "extreme", label: "Extreme", emoji: "💀", points: 150, color: "#ff4d4d" },
  { id: "chaos", label: "Chaos", emoji: "🌪️", points: 150, color: "#9b5cff" },
];

export const TRUTHS: Record<string, string[]> = {
  easy: [
    "What's your favorite snack of all time?",
    "Morning person or night owl? Be honest.",
    "What was your first ever screen name?",
    "What's a movie you can watch on repeat?",
    "Cats, dogs, or capybaras? Pick one.",
    "What's your most-used emoji?",
  ],
  funny: [
    "What's the weirdest thing you've eaten on purpose?",
    "Do your best evil laugh... describe it in words.",
    "What's the dumbest way you've ever injured yourself?",
    "If you were a potato dish, which one and why?",
    "What's your secret talent that is completely useless?",
    "Who in this room talks the most in a group chat?",
  ],
  random: [
    "If you could instantly master one useless skill, what would it be?",
    "What would your warning label say?",
    "Zombie apocalypse: who in this room goes down first?",
    "If your life had a theme song, what would it be?",
    "Which fictional world would you worst survive in?",
    "What object in your room would you save from a fire (besides people)?",
  ],
  personal: [
    "What's a fear you've never told this group?",
    "What's the biggest lie you've told this week?",
    "What's your most embarrassing search history topic?",
    "When did you last cry and why?",
    "What's something you pretend to like but secretly hate?",
    "What compliment do you secretly fish for?",
  ],
  friendship: [
    "Who in this room would you trust with your biggest secret?",
    "Who here would survive the longest in a zombie apocalypse?",
    "Whose fashion sense needs an intervention?",
    "Who in this room would be the worst at keeping a surprise party secret?",
    "If this group had a leader, who would it be... honestly?",
    "Who here gives the best advice?",
  ],
  embarrassing: [
    "What's the most embarrassing thing you've done in public?",
    "Show us your oldest photo on your phone (no chicken out).",
    "What's the cringiest message you've ever sent?",
    "Have you ever waved back at someone who wasn't waving at you? Describe it.",
    "What's a username from your past you're NOT proud of?",
    "What song do you secretly sing in the shower?",
  ],
  relationship: [
    "Who was your biggest crush ever?",
    "What's your biggest red flag? Be honest.",
    "What's the cheesiest pickup line that would work on you?",
    "Describe your perfect date using only 3 emojis.",
    "Have you ever liked a friend's partner? (You can pass... for -30 pts)",
    "What's the worst date you've ever been on?",
  ],
  hard: [
    "What's the meanest thing you've ever said about someone in this room?",
    "What's a secret you've kept from your best friend?",
    "If you had to delete one person's number forever, whose would it be?",
    "What's something you've done that still keeps you up at night?",
    "Have you ever blamed a fart on someone else? Name names.",
    "What's the biggest trouble you've ever been in?",
  ],
  extreme: [
    "Read out the last 5 messages of your most recent chat. All of them.",
    "Let the group go through your top 10 songs. No skipping.",
    "Call a random contact and say 'the eagle has landed'. Speaker on.",
    "Show your screen time report. RIGHT NOW.",
    "Post 'I lost a bet' as your status for 1 hour (group writes it).",
    "Reveal your most embarrassing saved photo (you choose which).",
  ],
  chaos: [
    "Swap seats with the player across from you and answer their next question too.",
    "Answer your next question in a robot voice or lose 50 pts.",
    "The group picks: truth about YOU, or you must dare without seeing it.",
    "Confess something. Anything. The group decides if it counts.",
    "You must say 'actually, I agree' to the next 3 things anyone says.",
    "Invent a rumor about yourself and present it as fact.",
  ],
};

export interface Dare {
  text: string;
  points: number;
  spicy: boolean;
}

export const DARES: Dare[] = [
  { text: "Do your best chicken impression for 10 full seconds.", points: 60, spicy: false },
  { text: "Do 5 jumping jacks while screaming your own name.", points: 60, spicy: false },
  { text: "Talk in an accent until your next turn (group picks the accent).", points: 60, spicy: false },
  { text: "Do your most dramatic movie death scene.", points: 80, spicy: false },
  { text: "Imitate another player until someone guesses who it is.", points: 80, spicy: false },
  { text: "Do a 15-second dance battle against the player on your left.", points: 80, spicy: false },
  { text: "Say a tongue twister 3 times fast. The group picks it.", points: 60, spicy: false },
  { text: "Make the player on your left laugh in 20 seconds or it counts as failed.", points: 100, spicy: false },
  { text: "Answer the next question entirely in song.", points: 80, spicy: false },
  { text: "Do a baby dinosaur hatching from an egg. Full performance.", points: 60, spicy: false },
  { text: "Balance your phone on your head for 10 seconds.", points: 60, spicy: false },
  { text: "Compliment every single player while keeping a straight face.", points: 80, spicy: false },
  { text: "Freestyle a 15-second rap about the player on your right.", points: 100, spicy: false },
  { text: "Crab-walk across the room and back.", points: 80, spicy: false },
  { text: "Do your best runway model walk with a narrator voice.", points: 60, spicy: false },
  { text: "Speak only in questions until your next turn.", points: 60, spicy: false },
  { text: "Be a news anchor reporting live on 'the chaos at this party'.", points: 80, spicy: false },
  { text: "Slow-motion replay your most heroic moment (group judges).", points: 60, spicy: false },
  { text: "Roar like a lion, then immediately meow like a kitten.", points: 60, spicy: false },
  { text: "Hold a plank for 15 seconds while the group counts.", points: 80, spicy: false },
  { text: "Invent a secret handshake with another player on the spot.", points: 80, spicy: false },
  { text: "Do an evil villain laugh for a full 10 seconds.", points: 60, spicy: false },
  { text: "Show the group the last photo in your camera roll.", points: 120, spicy: true },
  { text: "Let the group write your bio/status for the next hour.", points: 120, spicy: true },
  { text: "Send a voice note saying 'I dreamt about you' to the 3rd contact in your phone.", points: 150, spicy: true },
  { text: "Show your most-used emoji keyboard page. Explain yourself.", points: 100, spicy: true },
  { text: "Call a friend and ask 'do you think penguins have knees?'. Speaker on.", points: 150, spicy: true },
  { text: "Act out your morning routine in 20 seconds, no skipping the weird parts.", points: 100, spicy: true },
];

/* ————— Imposter ————— */

export interface ImposterPack {
  category: string;
  emoji: string;
  items: { word: string; hot: string[] }[]; // exactly 2 items
}

export const IMPOSTER_PACKS: ImposterPack[] = [
  { category: "Food", emoji: "🍽️", items: [ { word: "APPLE", hot: ["apple", "orchard", "pie", "fruit"] }, { word: "BANANA", hot: ["banana", "peel", "monkey", "yellow"] } ] },
  { category: "Fast food", emoji: "🍔", items: [ { word: "PIZZA", hot: ["pizza", "slice", "cheese", "italy"] }, { word: "BURGER", hot: ["burger", "patty", "bun", "fries"] } ] },
  { category: "Places", emoji: "🗺️", items: [ { word: "BEACH", hot: ["beach", "sand", "ocean", "swim"] }, { word: "MOUNTAIN", hot: ["mountain", "climb", "snow", "hike"] } ] },
  { category: "Pets", emoji: "🐾", items: [ { word: "CAT", hot: ["cat", "meow", "whisker", "litter"] }, { word: "DOG", hot: ["dog", "bark", "puppy", "bone"] } ] },
  { category: "Drinks", emoji: "☕", items: [ { word: "COFFEE", hot: ["coffee", "caffeine", "espresso", "latte"] }, { word: "TEA", hot: ["tea", "kettle", "herbal", "steep"] } ] },
  { category: "Sports", emoji: "⚽", items: [ { word: "SOCCER", hot: ["soccer", "football", "goal", "kick"] }, { word: "BASKETBALL", hot: ["basketball", "hoop", "dunk", "court"] } ] },
  { category: "Weather", emoji: "🌦️", items: [ { word: "SNOW", hot: ["snow", "ice", "winter", "cold"] }, { word: "RAIN", hot: ["rain", "umbrella", "wet", "storm"] } ] },
  { category: "Music", emoji: "🎵", items: [ { word: "GUITAR", hot: ["guitar", "strings", "chord", "strum"] }, { word: "PIANO", hot: ["piano", "keys", "pedal", "grand"] } ] },
  { category: "Sky", emoji: "🌌", items: [ { word: "MOON", hot: ["moon", "crater", "night", "lunar"] }, { word: "SUN", hot: ["sun", "hot", "burn", "day"] } ] },
  { category: "Snacks", emoji: "🍫", items: [ { word: "CHOCOLATE", hot: ["chocolate", "cocoa", "sweet", "bar"] }, { word: "CHEESE", hot: ["cheese", "milk", "smelly", "melt"] } ] },
  { category: "Fantasy", emoji: "🐉", items: [ { word: "DRAGON", hot: ["dragon", "fire", "wing", "scales"] }, { word: "UNICORN", hot: ["unicorn", "horn", "rainbow", "sparkle"] } ] },
  { category: "Transport", emoji: "🚂", items: [ { word: "TRAIN", hot: ["train", "rails", "tracks", "station"] }, { word: "AIRPLANE", hot: ["airplane", "plane", "fly", "wings"] } ] },
  { category: "Spots", emoji: "📚", items: [ { word: "LIBRARY", hot: ["library", "books", "quiet", "borrow"] }, { word: "CINEMA", hot: ["cinema", "movie", "popcorn", "screen"] } ] },
  { category: "Legends", emoji: "⚔️", items: [ { word: "PIRATE", hot: ["pirate", "ship", "treasure", "ocean"] }, { word: "NINJA", hot: ["ninja", "shadow", "stealth", "sword"] } ] },
];

export const IMPOSTER_TEMPLATES = [
  "Would you normally find this at home?",
  "Is it something you can hold in one hand?",
  "Would most kids recognize it instantly?",
  "Is it usually colorful?",
  "Can you buy it at a supermarket?",
  "Is it something you use every week?",
  "Does it make a sound?",
  "Is it bigger than a microwave?",
  "Would you give it as a gift?",
  "Is it alive right now?",
];

export const IMPOSTER_POWERS = [
  { id: "spy", name: "Spy", emoji: "🕵️", desc: "Peek: learn if one player is suspicious" },
  { id: "reveal", name: "Reveal", emoji: "🔍", desc: "Get one extra clue about the category" },
  { id: "steal", name: "Steal", emoji: "💰", desc: "Steal 50 points at the end" },
  { id: "silence", name: "Silence", emoji: "🤐", desc: "Skip one player's question" },
];

/* ————— Speed Quiz ————— */

export interface QuizQ {
  q: string;
  options: string[];
  answer: number;
  emoji: string;
}

export const QUIZ: QuizQ[] = [
  { q: "How many hearts does an octopus have?", options: ["1", "3", "8"], answer: 1, emoji: "🐙" },
  { q: "Which planet is the Red Planet?", options: ["Venus", "Mars", "Jupiter"], answer: 1, emoji: "🪐" },
  { q: "How many legs does a spider have?", options: ["6", "8", "10"], answer: 1, emoji: "🕷️" },
  { q: "Fastest land animal?", options: ["Lion", "Cheetah", "Horse"], answer: 1, emoji: "🐆" },
  { q: "What color is a Smurf?", options: ["Blue", "Green", "Purple"], answer: 0, emoji: "🧙" },
  { q: "Players on the field per soccer team?", options: ["9", "11", "13"], answer: 1, emoji: "⚽" },
  { q: "Largest ocean on Earth?", options: ["Atlantic", "Indian", "Pacific"], answer: 2, emoji: "🌊" },
  { q: "Sides on a hexagon?", options: ["5", "6", "7"], answer: 1, emoji: "⬡" },
  { q: "What do pandas mainly eat?", options: ["Fish", "Bamboo", "Honey"], answer: 1, emoji: "🐼" },
  { q: "Season after winter?", options: ["Spring", "Summer", "Fall"], answer: 0, emoji: "🌸" },
  { q: "Tallest animal alive?", options: ["Elephant", "Giraffe", "Moose"], answer: 1, emoji: "🦒" },
  { q: "How many continents are there?", options: ["5", "6", "7"], answer: 2, emoji: "🗺️" },
  { q: "Instrument with 88 keys?", options: ["Harp", "Piano", "Accordion"], answer: 1, emoji: "🎹" },
  { q: "Frozen water is called…?", options: ["Steam", "Ice", "Fog"], answer: 1, emoji: "🧊" },
  { q: "Raisins are dried…?", options: ["Plums", "Grapes", "Dates"], answer: 1, emoji: "🍇" },
  { q: "Currency of Japan?", options: ["Won", "Yuan", "Yen"], answer: 2, emoji: "💴" },
];

/* ————— Most Likely To ————— */

export const MLT_QUESTIONS = [
  "Who is most likely to become famous?",
  "Who would survive longest on a deserted island?",
  "Who laughs at their own jokes the most?",
  "Who would win a karaoke battle?",
  "Who replies to texts the fastest?",
  "Who would survive a horror movie?",
  "Who is most likely to be late to their own wedding?",
  "Who snacks the most during movies?",
  "Who would be the funniest stand-up comedian?",
  "Who falls asleep first at sleepovers?",
  "Who is the biggest drama queen?",
  "Who would win a staring contest?",
  "Who trips over nothing the most?",
  "Who sings loudest in the shower?",
  "Who brings the weirdest food to picnics?",
];

/* ————— Chaos events ————— */

export const CHAOS_EVENTS = [
  { id: "tiny", name: "TINY MODE", emoji: "🐜", desc: "Everyone shrinks!", fx: "tiny" },
  { id: "giant", name: "GIANT MODE", emoji: "🦕", desc: "Everyone is HUGE!", fx: "giant" },
  { id: "rain", name: "RAINING CHICKENS", emoji: "🐔", desc: "The sky has opinions.", fx: "rain" },
  { id: "float", name: "GRAVITY OFF", emoji: "🛸", desc: "Nobody touches the floor.", fx: "float" },
  { id: "speed", name: "TURBO MODE", emoji: "⚡", desc: "Everything is faster!", fx: "speed" },
];
