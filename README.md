# 🎉 PARTY CHAOS — Ultimate Social Party Games

> One phone. Up to 8 players. Pure chaos.

**PARTY CHAOS** is the ultimate social party game platform built with React, Vite, and Tailwind CSS. Play Truth or Dare, Imposter, XO Arena, Fight Night, Mini-Game Rush, Most Likely and more — all from a single phone!

🌐 **[Play Now →](https://party-chaos.vercel.app)**

---

## 🕹️ Game Modes

| Mode | Players | Description |
|------|---------|-------------|
| 🔥 **Truth or Dare** | 2+ | Spill secrets or take on wild dares |
| 🕵️ **Imposter** | 3+ | Find the faker among your friends |
| ❌ **XO Arena** | 2+ | Tic-Tac-Toe with party twists |
| 🥊 **Fight Night** | 2+ | Head-to-head player battles |
| ⚡ **Mini-Game Rush** | 2+ | Rapid-fire mini-game challenges |
| 👀 **Most Likely To** | 3+ | Vote on who's most likely to... |
| 🌪️ **Friends Chaos Night** | 2+ | All 6 modes, shuffled, back-to-back |

## ✨ Features

- 🎮 **6 unique game modes** — variety for every party
- 👥 **2-8 players** on a single phone
- 🎭 **Character roster** — unlock and collect fighters
- ⭐ **Ranked ladder** — climb from Bronze to Chaos Champion
- 📅 **Daily challenges** — earn coins and rewards
- 🏆 **Leaderboard** — compete for all-time glory
- 🔊 **Sound effects** — immersive party atmosphere
- 📱 **PWA ready** — install on your phone like a native app
- 🌙 **Dark mode** — gorgeous neon-on-dark design
- ♿ **Accessible** — ARIA labels and reduced motion support

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev        # http://localhost:3000

# Build for production
npm run build      # outputs to dist/
```

## 🌐 Deploy

### Vercel (recommended)
```bash
npx vercel            # first deploy
npx vercel --prod     # production deploy
```
Or import this repo at [vercel.com/new](https://vercel.com/new) — Vercel auto-detects Vite.

### Netlify
1. Run `npm run build`
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag the `dist/` folder → done!

### GitHub Pages
```bash
npm run build
npx gh-pages -d dist
```

## 🛠️ Tech Stack

- **React 18** — UI framework
- **Vite** — lightning-fast build tool
- **Tailwind CSS 4** — utility-first styling
- **TypeScript** — type safety
- **Framer Motion** — smooth animations
- **Canvas Confetti** — celebration effects
- **Lucide React** — icons
- **Recharts** — stats visualization

## 📁 Project Structure

```
src/
├── App.tsx          # Main app shell with routing
├── main.tsx         # Entry point
├── index.css        # Global styles & animations
├── store.tsx        # Game state management
├── components/
│   └── ui.tsx       # Shared UI components
├── games/
│   ├── TruthOrDare.tsx
│   ├── Imposter.tsx
│   ├── XOArena.tsx
│   ├── FightNight.tsx
│   ├── MiniRush.tsx
│   └── MostLikely.tsx
├── screens/
│   ├── Hub.tsx      # Main menu & profile
│   ├── LobbyRoom.tsx
│   └── Results.tsx
├── data/
│   ├── characters.ts
│   └── content.ts
└── lib/
    ├── sound.ts
    └── storage.ts
```

## 🤝 Contributing

Feel free to open issues and pull requests! All contributions are welcome.

## 📄 License

MIT © [nabil003003](https://github.com/nabil003003)

---

Made with ❤️ for epic game nights. 🎉
