# Vidya Storage

A small React app for keeping a personal shelf of retro video games. Each card shows the game on its original
cartridge or disc, with title, platform, genre, release year and developer. Games are stored in the browser's
localStorage, so the collection survives reloads without a server.

## Features

- Browse a seeded collection of NES, SNES, N64, Genesis and PSX games.
- Add, edit and delete games. Covers are picked from local files and resized in the browser before they are saved.
- Filter by title, release year, genre and developer. Filters apply as you type.
- Everything persists in localStorage. If the browser refuses to store, the app says so instead of losing the data
  silently.

## Development

```sh
npm install
npm run dev       # http://localhost:5173/Vidya-Finale/
npm run lint
npm test          # node:test unit tests for the game list helpers
npm run build     # production build in dist/
```

## Deploy

The Vite base path is `/Vidya-Finale/`. `npm run deploy` builds and pushes `dist/` to the `gh-pages` branch.

## Layout

```
src/
  App.jsx              page layout, filters and collection state
  components/
    AddGame.jsx        form for a new game
    Game.jsx           card, inline edit form and delete
  lib/
    games.js           seed data, storage helpers and filtering
    image.js           downscale a picked cover to a small data URL
public/
  images/              cover art (webp)
  cartridges/          cartridge art (webp)
artwork/               original cover and cartridge files the webp copies were made from
```
