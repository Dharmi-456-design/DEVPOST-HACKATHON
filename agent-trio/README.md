# Agent Trio — AI Event Planner

**Three AI Minds. One Perfect Event.**

Agent Trio is a full-stack multi-agent AI Event Planner where three specialized AI agents collaborate, execute, audit, and self-correct event plans:

1. **Mastermind** — Strategic Planner & Task Manager
2. **Workhorse** — Execution & Plan Generator
3. **Devil's Advocate** — Quality Auditor & Risk Reviewer

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, React Router, Recharts, Framer Motion, Lucide Icons, jsPDF
- **Backend:** Node.js, Express, Google GenAI SDK (`@google/genai`), Zod, Helmet, Rate Limiting, SSE Streaming
- **Database:** Supabase PostgreSQL (with automatic local JSON fallback for development)

## Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   cd DEVPOST-HACKATHON/agent-trio
   npm --prefix server install
   npm --prefix client install
   ```

2. **Configure environment variables:**
   - Copy `server/.env.example` to `server/.env` and add `GEMINI_API_KEY` (optional if using Demo Mode) and Supabase credentials (optional; falls back to `server/data/local-db.json`).
   - Copy `client/.env.example` to `client/.env`.

3. **Run Backend & Frontend:**
   ```bash
   # Terminal 1 (Backend)
   npm --prefix server run dev

   # Terminal 2 (Frontend)
   npm --prefix client run dev
   ```

## Demo Mode
No API key? Click **Try Live Demo Mode** on the Landing Page or toggle **Simulated Demo Mode** on the Create Event page to experience the full Mastermind → Workhorse → Devil's Advocate rejection & correction loop.

## API Endpoints
- `GET /api/health` — Backend health & configuration status
- `POST /api/events` — Create event
- `GET /api/events` — List events
- `GET /api/events/:id` — Get event details
- `DELETE /api/events/:id` — Delete event
- `POST /api/events/:id/generate` — Run multi-agent orchestration (supports SSE streaming)
- `GET /api/events/:id/plan` — Get generated event plan
- `GET /api/events/:id/agents` — Get agent execution logs
- `PATCH /api/events/:id/checklist/:itemId` — Toggle checklist item
- `PATCH /api/events/:id/plan` — Update event plan

## Deployment
- **Database:** Run `database/schema.sql` in your Supabase SQL Editor.
- **Backend (Render):** Deploy `server/` using `render.yaml` and set `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `CLIENT_URL`.
- **Frontend (Vercel):** Deploy `client/` with `VITE_API_URL` pointing to your Render backend URL.
