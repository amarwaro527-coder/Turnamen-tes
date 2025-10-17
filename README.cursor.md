# Tournament MVP (React + Phaser + Firebase + Supabase)

This is a minimal MVP tournament platform with two HTML5 Phaser mini games.

## Features
- Firebase Auth (Email + Google)
- Two Phaser games: Block Tap (Game1) and Stack Timing (Game2)
- Tournament grouping into 10-player groups, auto-advance top 2
- Realtime leaderboard via Firebase Realtime Database
- Admin endpoints to start/reset tournament
- Modular shared utilities and constants

## Project Structure
```
frontend/               # React (Vite) app
  index.html
  main.jsx
  pages/
  components/
  services/
backend/                # Node API + Firebase Admin + Supabase client
  api/server.js
  firebase.config.js
  supabase.config.js
  tournamentManager.js
shared/                 # Shared constants and helpers
  constants.js
  utils.js
games/
  game1/main.js
  game2/main.js
assets/                 # Placeholder for shared assets
```

## Prerequisites
- Node.js 18+
- Firebase project with Realtime Database enabled
- Supabase project (service role key) [optional for MVP]

## Environment Variables
Copy `.env.example` to `.env` and fill in values.

```
cp .env.example .env
```

Required for frontend (Vite):
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_DATABASE_URL`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`

Required for backend:
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY` (escape newlines as \n)
- `FIREBASE_DATABASE_URL`
- `SUPABASE_URL` (optional)
- `SUPABASE_SERVICE_ROLE_KEY` (optional)
- `PORT` (default 3001)

## Install
```bash
npm install
```

## Run (Dev)
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## How it Works
- Start tournament with POST `/api/admin` body `{ "action": "start" }`.
- The system groups players (from `tournament/players`) into groups of 10, assigns Game1.
- Players play via Dashboard links; upon 30s, scores auto-submitted to API with Firebase ID token.
- Leaderboard aggregates totals; when all groups finished or timeout, top 2 from each group advance to next round (Game2). Repeat until winner.

## Notes
- For demo, you can seed users in Realtime Database under `tournament/players` or implement a join button writing the current user there.
- Update UI styling and game logic as needed. Prepared for future Telegram or blockchain integration via modular shared layer.
