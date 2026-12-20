# NEXUS BUSINESS — Telegram Mini App MVP

Starter project: React + TypeScript + Vite frontend, Express API, Prisma and PostgreSQL.

## Structure
- `web/` — Telegram Mini App interface
- `server/` — API server
- `server/prisma/` — database schema and seed

## Local start
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` in the project root and fill in `DATABASE_URL`.
3. Run `npm install`.
4. Run `npm run db:push`.
5. Run `npm run db:seed`.
6. Run `npm run dev`.

Frontend: http://localhost:5173  
API health: http://localhost:3001/health

## Render
Deploy the repository root as a Node Web Service:
- Build command: `npm install && npm run build`
- Start command: `npm run start --workspace server`
- Add `DATABASE_URL` from the PostgreSQL service's **Internal Database URL**.
- Add `WEB_ORIGIN` after the frontend is deployed.
- Use the Frankfurt region for both services.

For a separate frontend deployment, deploy `web` as a static site:
- Root directory: `web`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Set `VITE_API_URL` to the public API URL.

This is an MVP starter, not production-ready. Before real business use, implement Telegram `initData` signature verification, real role-based authorization, backups, audit review, and secure secret management. Do not put database credentials or bot tokens in frontend code.
