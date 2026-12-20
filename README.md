# Forge

**Building yourself through consistency.**

Forge is a personal fitness operating system: a mobile-first, installable web app (PWA) for training, nutrition, meal prep, habits and progress. It works like a coach, journal and planner in one.

## Features

| Section | What it does |
| --- | --- |
| **Dashboard** | Greeting, today's workout, daily checklist, streak, weekly progress |
| **Workouts** | Push / Pull / Legs plan, live workout logger with rest timer, history, personal records |
| **Progressive overload** | Shows last performance and suggests more reps or more weight each session |
| **Nutrition** | Protein, calories, carbs, fats, fiber and water tracking, quick-add foods, protein shakes, creatine tracker |
| **Meal Prep** | Track prepped meals (fridge/freezer, meals left, freshness), meal ideas, social media inspiration |
| **Habits** | 8 habits with streaks, weekly completion % and a weekly grid |
| **Progress** | Weight trend chart, measurements, before/current photos, strength increases |
| **Learn** | Beginner guides: protein, creatine, progressive overload, meal prep, training safely, recovery |
| **Settings** | Profile, targets, gym days, reminders, partner (coming soon), backup/restore |

## Getting started

```bash
npm install
npm run dev      # start the dev server at http://localhost:5173
npm run build    # production build in dist/
npm run preview  # preview the production build (service worker active)
```

## Deploying to GitHub Pages

1. Push this repo to GitHub.
2. In the repo: **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` builds and deploys automatically (`.github/workflows/deploy.yml`).
4. The app will be at `https://<your-username>.github.io/<repo-name>/`.

The app uses relative asset paths (`base: './'`) and hash URLs (`/#/workouts`), so it works under any repo name without extra config.

## Install on your phone

- **iPhone:** open the site in Safari → Share → **Add to Home Screen**.
- **Android:** open in Chrome → menu → **Install app**.

Once installed it works offline.

## Project structure

```
src/
  App.jsx                 routes + bottom navigation
  main.jsx                entry point, registers the service worker
  components/             shared UI (cards, buttons, sheets, chart, nav)
  pages/                  one file per screen
  data/                   workout plan, habits, foods, recipes, guides
  store/
    defaults.js           shape of all saved data + default targets
    StoreContext.jsx      global state, auto-saves to storage
    workoutLogic.js       rotation, previous performance, overload, PRs
    habitLogic.js         nutrition totals, habit completion, streaks
  lib/
    storage.js            the ONLY place that touches localStorage
    notifications.js      reminder notifications
    linkPreview.js        social link helpers (future API integration point)
  features/partner/       partner feature structure (future)
public/
  manifest.webmanifest    PWA manifest
  sw.js                   service worker (offline support)
  icons/                  app icons (regenerate: node scripts/generate-icons.mjs)
```

## Data and privacy

All data is stored on the device in `localStorage`. Nothing is uploaded. Use **Settings → Export** to back up, especially before switching phones.

## Roadmap

- **Cloud sync** (Supabase or Firebase): `lib/storage.js` has an `onChange` hook for a sync module, and each top-level state key maps to a table/collection.
- **Partner feature**: accounts, then shared goals, workouts, encouragement and meal ideas. See `src/features/partner/partnerService.js`.
- **Push notifications when the app is closed**: needs a push server (e.g. Firebase Cloud Messaging). The service worker already handles notification clicks.
- **Social link previews** via official oEmbed APIs from a small backend. See `src/lib/linkPreview.js`.

---

*General fitness education, not medical advice. Under 18? Check with a parent and your GP before starting supplements like creatine.*
