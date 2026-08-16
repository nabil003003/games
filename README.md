# Yes… or No? 💘 — The Lovers' Game

A fun, interactive couples game built with React + Vite + Tailwind CSS.
15 questions across 5 levels. The **Yes ❤️** button grows bigger and more
irresistible with every answer, while the **No 😈** button runs away around
the screen — and becomes literally uncatchable on the final question.

Fully client-side, no backend, no build-time secrets → **free to host
anywhere static files are served**.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build

```bash
npm run build      # outputs the static site to dist/
```

Everything the site needs ends up in `dist/` — that single folder is what
you deploy.

## Host it for free (pick one)

### 1. Netlify Drop — fastest, 30 seconds, no CLI
1. Run `npm run build`.
2. Go to https://app.netlify.com/drop
3. Drag the `dist/` folder onto the page. Done — you get a live
   `https://your-game.netlify.app` URL.

### 2. Vercel — free, with a permanent URL
```bash
npx vercel            # first deploy (accept the defaults)
npx vercel --prod     # every update after that
```
Or import the Git repo at https://vercel.com/new — Vercel auto-detects
Vite (`npm run build`, output `dist`).

### 3. GitHub Pages — free, tied to a repo
```bash
npm run build
npx gh-pages -d dist   # first time: npm i -D gh-pages
```
Then enable *Settings → Pages → Deploy from branch → gh-pages*.

### 4. Cloudflare Pages — free, custom domain friendly
Import the repo at https://pages.cloudflare.com with build command
`npm run build` and output directory `dist`.

## Customizing the questions

All questions, level names, taunts, dares and couple profiles live in
`src/data/questions.ts` — edit that one file to make the game yours.
