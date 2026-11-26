# ADITYA V B — Interactive Personal Portfolio

A modern, dark-themed personal portfolio built with React, TypeScript, Vite, and Framer Motion, paired with a standalone private Node.js + SQLite backend.

## Project Structure

- **Frontend (`src/`, `public/`, `index.html`)**: Personalized welcome flow, hero showcase, About Me, Education, Skills, Projects (`LOIN FITNESS`, `A-ONE STORE`), Certifications, Social Profiles & GitHub integration, Contact, interactive Games Arena (`Code Detective`, `Mind Maze`, `Cyber Security Challenge`) with Leaderboard, and private `/admin` dashboard.
- **Standalone Backend (`backend/`)**: Independent Node.js HTTP server & SQLite database (`user_details` & `game_scores`), cookie-based admin authentication, input validation, and optional Supabase SQL schema (`supabase/user_details.sql`).

## Local Development

### 1. Start the Backend (`backend/`)

```bash
cd backend
cp .env.example .env
# Edit backend/.env to set ADMIN_PASSWORD and SESSION_SECRET
npm start
```

### 2. Start the Frontend

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` for the portfolio or `http://localhost:5173/admin` for the private **USER DETAILS** dashboard.
