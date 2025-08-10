# Production Planning Dashboard (Node.js)

ClickUp → DB → Web Dashboard + LINE notifications.

## Features (MVP)
- Pull tasks from ClickUp lists (initial sync).
- Receive real-time updates via ClickUp webhooks.
- Store normalized tasks in SQLite (Prisma).
- Simple dashboard (EJS) with KPIs + latest jobs.
- Push LINE messages for key events (new job, blocked).

## Quick Start (Local)
```bash
cp .env.example .env
# Fill in your tokens and IDs in .env
npm install
npx prisma migrate dev --name init
npm run dev
```
- Seed once from ClickUp:
```bash
curl -X POST http://localhost:3000/admin/sync
```
- Open http://localhost:3000

## Webhook (ClickUp → this app)
1. Expose your app (e.g., Cloud/VPS or `ngrok http 3000`).
2. Set `PUBLIC_BASE_URL` in `.env` to the public URL.
3. Create a webhook to: `POST {PUBLIC_BASE_URL}/webhooks/clickup` (events: taskCreated, taskUpdated).  
   You can uncomment the bootstrap code in `src/server.js` to auto-create once.

## Docker
```bash
docker compose up --build
```

## File Map
- prisma/schema.prisma — DB models (Task, EventLog)
- src/clickup.js — ClickUp client
- src/line.js — LINE push
- src/kpis.js — KPI helpers
- src/webhook.js — webhook handler + storage + notify
- src/routes.js — API + dashboard routes
- src/views/ — EJS templates
- src/server.js — Express bootstrap

## Customization ideas
- Map ClickUp custom fields (SKU, qty, machine, shift) into `Task.customFields`.
- Add charts (throughput, on-time rate) with a frontend framework later.
- Add auth for admin endpoints, teams/spaces auto-discovery, etc.
