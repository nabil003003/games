export interface LevelDef {
  name: string;
  emoji: string;
  tagline: string;
  color: string;
}

export interface QuestionDef {
  level: number; // index dans LEVELS
  text: string; // {partner} = prénom de celui/celle qui a lancé le jeu
  hint: string;
  burst: string[]; // emojis projetés si OUI
  ouiMsgs: string[];
  nonMsgs: string[];
}

export const LEVELS: LevelDef[] = [
  {
    name: "Échauffement mignon",
    emoji: "🐣",
    tagline: "Questions faciles, cœurs tout doux.",
    color: "#ff7eb6",
  },
  {
    name: "Ça rigole",
    emoji: "😂",
    tagline: "Le sourire est obligatoire.",
    color: "#ffb84c",
  },
  {
    name: "Ça se corse",
    emoji: "🌶️",
    tagline: "Les aveux commencent…",
    color: "#ff5d5d",
  },
  {
    name: "Zone gênante",
    emoji: "🙈",
    tagline: "On ne juge pas. Enfin… presque pas.",
    color: "#2ec4b6",
  },
  {
    name: "Quitte ou double",
    emoji: "💥",
    tagline: "Les questions ultimes. Pas de retour en arrière.",
    color: "#ff2e63",
  },
];

export const QUESTIONS: QuestionDef[] = [
  // ——— Niveau 1 ———
  {
    level: 0,
    text: "Est-ce que tu penses à moi au moins 10 fois par jour ?",
    hint: "Le minimum syndical, quoi.",
    burst: ["❤️", "💖", "✨", "💗"],
    ouiMsgs: ["Bien ! Moi c'est plutôt 100 fois 💘", "Validé par le ministère de l'Amour ✅"],
    nonMsgs: ["QUOI ?! Bon… c'est noté 📝😤", "Le cœur a buggé, on ignore celui-là 🙃"],
  },
  {
    level: 0,
    text: "Trouves-tu que mon sourire illumine ta journée ?",
    hint: "Une seule bonne réponse possible.",
    burst: ["😁", "☀️", "💛", "✨"],
    ouiMsgs: ["Évidemment 😎✨", "Ce sourire : une centrale solaire ☀️"],
    nonMsgs: ["Pfff, tu es juste ébloui·e, c'est tout 😌", "Mensonge détecté 🚨"],
  },
  {
    level: 0,
    text: "Veux-tu me faire un câlin dès que ce jeu est terminé ?",
    hint: "Attention : contrat officiel.",
    burst: ["🤗", "💞", "💗", "🥰"],
    ouiMsgs: ["Câlin chargé à 100% 🔋🤗", "Contrat signé, bisous à la clé 📜💋"],
    nonMsgs: ["Trop tard, le câlin est déjà programmé 🤗", "Le bouton Non vient de perdre son job 😤"],
  },

  // ——— Niveau 2 ———
  {
    level: 1,
    text: "M'aimes-tu encore plus que la pizza ?",
    hint: "Réponds avec ton cœur, pas ton estomac 🍕",
    burst: ["🍕", "❤️", "🎉", "💛"],
    ouiMsgs: ["LA pizza ?! Médaille d'or directe 🥇", "Sacrilège assumé, respect 🫡❤️"],
    nonMsgs: ["La pizza 🍕 avant moi ?! C'est noté.", "Trahison officiellement enregistrée 📝"],
  },
  {
    level: 1,
    text: "Avoues-tu que je choisis TOUJOURS mieux les films que toi ?",
    hint: "Les faits sont têtus 🎬",
    burst: ["🎬", "🍿", "⭐", "😎"],
    ouiMsgs: ["Zéro navet depuis moi, la preuve 🎬✨", "Netflix peut témoigner 🍿"],
    nonMsgs: ["Ah bon ? On reparle de « ce » film de 3 h ? 🤨", "L'ego a pris le micro 🎤"],
  },
  {
    level: 1,
    text: "Est-ce que tu ris à mes blagues même quand elles sont nulles ?",
    hint: "Surtout quand elles sont nulles.",
    burst: ["😂", "🎤", "✨", "💛"],
    ouiMsgs: ["C'est ça l'amour : rire en avance 😂", "Mes blagues > le stand-up, officiellement 🎤"],
    nonMsgs: ["Elles sont drôles ET gratuites, en plus !", "Ok… plus aucune blague pendant 24 h. Punition 😌"],
  },

  // ——— Niveau 3 ———
  {
    level: 2,
    text: "M'as-tu déjà cherché·e sur les réseaux AVANT notre premier date ?",
    hint: "On le sait tous·tes… avoue 🕵️",
    burst: ["🕵️", "💘", "🔥", "✨"],
    ouiMsgs: ["Stalker officiel·le certifié·e 🕵️❤️", "Comme tout le monde, et alors ?! 😤"],
    nonMsgs: ["Menteur·se ! Ton historique dit l'inverse 🤥", "Wow, quel self-control 👏"],
  },
  {
    level: 2,
    text: "As-tu déjà piqué dans mon assiette en disant « j'ai pas faim » ?",
    hint: "Les frites ne disparaissent pas toutes seules 🍟",
    burst: ["🍟", "🔥", "❤️‍🔥", "😋"],
    ouiMsgs: ["AVEU EN DIRECT ! 🍟🚨", "Coupable mais mignon·ne, ça passe 😌"],
    nonMsgs: ["Les frites portent plainte 🍟⚖️", "Le tribunal des gourmands est saisi 👨‍⚖️"],
  },
  {
    level: 2,
    text: "Acceptes-tu de me donner ton DERNIER carré de chocolat ?",
    hint: "Le vrai test de générosité 🍫",
    burst: ["🍫", "🥹", "💘", "✨"],
    ouiMsgs: ["Saint·e patron·ne de la Chocolaterie 🍫✨", "Ce geste vaut tous les « je t'aime » 🥹"],
    nonMsgs: ["Le chocolat a gagné. Historique 🍫🏆", "Ce jour restera gravé dans les mémoires 🗓️"],
  },

  // ——— Niveau 4 ———
  {
    level: 3,
    text: "T'es-tu déjà entraîné·e devant le miroir avant de me parler ?",
    hint: "Miroir, mon beau miroir… 🪞",
    burst: ["🪞", "🙈", "💖", "✨"],
    ouiMsgs: ["Et ça a marché, avoue 😏🪞", "Répétition générale = succès garanti 🎭"],
    nonMsgs: ["Talent brut alors… très suspect 🤨", "Le miroir est prêt à témoigner 🪞"],
  },
  {
    level: 3,
    text: "As-tu déjà regardé mon téléphone « par accident » ?",
    hint: "L'accident le plus fréquent du monde 📱",
    burst: ["📱", "🫣", "💖", "✨"],
    ouiMsgs: ["Au moins c'est honnête 📱😅", "Curiosité niveau FBI, j'adore 🕵️"],
    nonMsgs: ["L'accident le mieux gardé du monde 🤫", "Ton self-control mérite un prix 🏆"],
  },
  {
    level: 3,
    text: "Est-ce que tu fais le même bruit bizarre que moi quand tu ris trop fort ?",
    hint: "On devient la même personne, c'est officiel 🫠",
    burst: ["🫠", "😂", "💖", "✨"],
    ouiMsgs: ["Contamination totale. C'est grave docteur ? 🫠", "Officiellement fusionné·es 😂"],
    nonMsgs: ["Impossible, ce bruit est breveté par MOI 📜", "Tu le fais en cachette, on le sait 😏"],
  },

  // ——— Niveau 5 ———
  {
    level: 4,
    text: "Me trouves-tu encore plus beau/belle le matin, AVANT le café ?",
    hint: "Cheveux en bataille inclus·e.",
    burst: ["🌅", "❤️‍🔥", "✨", "🥱"],
    ouiMsgs: ["Version « réveil » = édition collector 🌅", "Le café peut aller se rhabiller ☕"],
    nonMsgs: ["Le café vient de gagner un·e fan ☕💔", "Pas réveillé·e du bon côté, visiblement 😤"],
  },
  {
    level: 4,
    text: "Es-tu prêt·e à regarder MA série, en entier, sans râler ?",
    hint: "Oui. Même les épisodes lents.",
    burst: ["📺", "🏆", "❤️‍🔥", "🔥"],
    ouiMsgs: ["Héros/Héroïne de l'année 🏆📺", "Ce sacrifice sera gravé dans le marbre 🗿"],
    nonMsgs: ["Le canapé se souviendra de ce refus 🛋️", "Négociations rompues ❌📺"],
  },
  {
    level: 4,
    text: "Dans 50 ans, seras-tu toujours là pour me tenir la main ?",
    hint: "La vraie question. La seule. ❤️",
    burst: ["💍", "♾️", "❤️", "✨", "🥹"],
    ouiMsgs: ["POUR LA VIE 🥹💍", "50 ans minimum, on vise l'infini ♾️❤️"],
    nonMsgs: ["Erreur 404 : ce Non n'existe pas 😇"],
  },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;

/** La dernière question : le Non ne peut JAMAIS être attrapé. */
export const FINAL_QUESTION_INDEX = TOTAL_QUESTIONS - 1;

export const DODGE_MSGS = [
  "Raté ! 😝",
  "Trop lent·e ! 🏃💨",
  "Le Non s'est fait la malle ! 😈",
  "Presque ! 🤏",
  "Il est en pleine forme aujourd'hui…",
  "Nope nope nope !",
  "Le Non a peur de toi 🙈",
  "Essaie encore, pour rire 😏",
  "Il a des jambes, maintenant ! 🦵",
  "Non non et re-non !",
];

export const FINAL_DODGE_MSGS = [
  "Non ?! À CETTE question ?! 😱",
  "Le bouton Non démissionne ✋",
  "Même lui sait que c'est OUI 🥹",
  "Il est parti chercher de l'aide 🏃",
  "Spoiler : ça finit en OUI 💍",
  "Le Non est en PLS 😵",
];

export const COMIC_WORDS = ["ZUT !", "OH NON !", "SCANDALE !", "AUDACE !", "AÏE !", "TRICHÉ !"];

export const GAGES = [
  "30 secondes de câlin, chrono en main ⏱️🤗",
  "Un massage de 5 minutes, sans négocier 💆",
  "{answerer} choisit le prochain film… sans râler 🎬",
  "Un bisou sur le front toutes les heures pendant 24 h 😚",
  "Déclarer son amour en chantant, là, maintenant 🎤",
  "Complimenter l'autre pendant 60 secondes non-stop 🥰",
  "Imiter l'autre pendant 1 minute (avec tendresse) 🪞",
  "Préparer le prochain petit-déjeuner surprise 🥐",
  "Écrire 3 raisons d'aimer l'autre, à voix haute 📜",
  "Danse lente improvisée, même sans musique 🐢💃",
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
      title: "Fusion totale",
      emoji: "💞",
      color: "#ff2e63",
      msg: (a, b, oui) =>
        `${b} a dit OUI ${oui} fois sur ${oui}, sans la moindre hésitation. ${a}, tu as gagné le gros lot : ce cœur-là est 100 % à toi, corps, âme et frites comprises.`,
    };
  if (pct >= 75)
    return {
      title: "Les Complices",
      emoji: "💘",
      color: "#ff7eb6",
      msg: (a, b) =>
        `${b} craque officiellement pour ${a}, et ce petit sourire en répondant ne trompait personne. Un couple qui rit ensemble reste ensemble — la science est formelle (enfin, nous).`,
    };
  if (pct >= 50)
    return {
      title: "Équilibre parfait",
      emoji: "⚖️",
      color: "#ffb84c",
      msg: (a, b) =>
        `Ni trop gaga, ni trop taquin : ${a} et ${b} ont trouvé le dosage exact entre tendresse et mauvaise foi. C'est ça, un couple qui dure.`,
    };
  if (pct >= 25)
    return {
      title: "Les Taquins",
      emoji: "😏",
      color: "#2ec4b6",
      msg: (a, b) =>
        `${b} aime ${a}, mais préférerait avaler un citron que l'admettre trop vite. Derrière chaque « Non » se cache en fait un énorme câlin en attente de téléchargement.`,
    };
  return {
    title: "Rebelles officiels",
    emoji: "😈",
    color: "#ff5d5d",
    msg: (a, b) =>
      `${b} a dit Non à presque tout… et ${a} l'aime quand même, ce qui est la plus grande preuve d'amour de l'histoire de ce jeu. Le bouton Non vous remercie pour cette carrière exceptionnelle.`,
  };
}
