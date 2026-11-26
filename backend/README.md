# Portfolio Backend (`user_details` & `game_scores`)

Standalone Node.js backend service using built-in `node:http`, `node:crypto`, and `node:sqlite` (Node 22.5+).

## Setup

1. Copy `.env.example` to `.env` inside `backend/` and set a strong `ADMIN_PASSWORD` and `SESSION_SECRET`.
2. Start the backend server:

```bash
cd backend
npm start
```

The server listens on `http://127.0.0.1:3001` and creates a private SQLite database at `backend/data/portfolio.db` with two separate tables:
- `user_details`: private visitor registrations (`id`, `nickname`, `phone_number`, `created_at`) — accessible only via authenticated `/admin` sessions.
- `game_scores`: game progress and scores (`id`, `user_id`, `game_id`, `difficulty`, `score`, `max_score`, `progress_pct`, `completed`, `created_at`).
