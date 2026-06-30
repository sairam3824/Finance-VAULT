# VAULT

VAULT is an AI-powered personal finance dashboard built for the Replit Hackathon. It combines Plaid sandbox banking data, SQLite persistence, investment holdings, transaction analytics, anomaly detection, and OpenAI-generated spending recaps in a dark fintech cockpit UI.

## Features

- Plaid sandbox Link flow for accounts, transactions, and investments
- SQLite database with WAL mode and idempotent upserts
- Dashboard with net worth, assets, liabilities, spending trends, and category mix
- Transaction search, category filtering, and pagination
- Investment holdings with allocation breakdown
- AI spending recap powered by OpenAI with deterministic fallback
- Pure SQL anomaly detection for unusual category-level spending
- Responsive React UI with loading, empty, and error states
- Replit-ready backend static serving for production builds

## Tech Stack

- Backend: Node.js, Express
- Frontend: React 18, Vite, Tailwind CSS
- Database: better-sqlite3
- Banking: Plaid Node SDK
- AI: OpenAI SDK
- Charts: Recharts
- UI: lucide-react, react-plaid-link

## Project Structure

```text
.
├── package.json
├── server/
│   ├── index.js
│   ├── database.js
│   ├── plaidClient.js
│   ├── openaiClient.js
│   └── routes/
├── client/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
├── .env.example
├── torun.txt
└── LICENSE
```

## Environment Variables

Create a local `.env` file or add these as Replit Secrets:

```bash
PLAID_CLIENT_ID=
PLAID_SECRET=
PLAID_ENV=sandbox
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o
PORT=3001
NODE_ENV=development
```

Do not commit `.env`. The repository includes `.env.example` as the safe template.

## Local Development

Install dependencies:

```bash
npm install
```

Run backend and frontend together:

```bash
npm run dev
```

Open:

- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:3001/api/health`

The Vite frontend proxies `/api` to the Express backend on port `3001`.

## Plaid Sandbox Demo

1. Add valid Plaid sandbox credentials to your environment.
2. Run `npm run dev`.
3. Open `http://localhost:5173`.
4. Click **Connect Account**.
5. Use Plaid sandbox credentials:

```text
username: user_good
password: pass_good
```

After the token exchange, VAULT syncs accounts, transactions, and investments, then reloads the dashboard.

## AI Insights

The AI recap endpoint is:

```text
GET /api/insights/spending-recap?days=30
```

Behavior:

- Does not call OpenAI when there are zero transactions.
- Uses `OPENAI_MODEL` first.
- Retries with `gpt-4o-mini` on failure.
- Falls back to a deterministic recap if both AI calls fail.

## Production / Replit

Build the frontend:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

In production, Express serves `client/dist` and falls back to `index.html` for SPA routes. The backend binds to `0.0.0.0` for Replit compatibility.

## Useful Scripts

```bash
npm run dev          # backend + frontend
npm run dev:server   # backend only
npm run dev:client   # frontend only
npm run build        # install/build frontend
npm start            # production server
```

## Troubleshooting

If port `3001` is already in use:

```bash
lsof -ti :3001
kill <PID>
```

If Plaid Link fails, confirm `PLAID_CLIENT_ID`, `PLAID_SECRET`, and `PLAID_ENV=sandbox` are set.

If AI recap falls back to a template, confirm `OPENAI_API_KEY` is set.

## License

MIT. See [LICENSE](./LICENSE).
