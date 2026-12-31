# Server Health & Uptime Monitor

Monitors HTTP(S) endpoints every 60 seconds and shows status, latency and recent history on a dashboard.

**Stack:** React (Vite) + Tailwind CSS · Express · MongoDB (Mongoose)

## Project structure

```
.
├── client/                 React dashboard
│   └── src/
│       ├── api/            Axios client
│       ├── components/     UI components
│       ├── hooks/          Data fetching and timers
│       └── utils/          Formatting and summary maths
└── server/                 Express API and background worker
    └── src/
        ├── config/         Environment and database
        ├── jobs/           Cron scheduler
        ├── middleware/     Error handling
        ├── models/         Mongoose schema
        ├── routes/         /api/health, /api/monitors
        ├── services/       URL checking
        └── utils/          URL validation
```

## Local setup

### Prerequisites

- Node.js 20 or newer
- MongoDB running locally, or a hosted connection string (for example MongoDB Atlas)

### 1. Start the API

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 2. Start the dashboard (second terminal)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open <http://localhost:5173>. Vite forwards `/api` requests to `http://localhost:5000`.
If you change the server's `PORT`, update the proxy target in `client/vite.config.js`.

### 3. Check it works

```bash
curl http://localhost:5000/api/health
```

## Environment variables

| Variable | Where | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | server | `5000` | API port |
| `MONGO_URI` | server | `mongodb://localhost:27017/uptime_monitor` | MongoDB connection string |
| `CLIENT_URL` | server | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `REQUEST_TIMEOUT_MS` | server | `10000` | Timeout for each check |
| `CHECK_CONCURRENCY` | server | `10` | Checks run in parallel |
| `VITE_API_BASE_URL` | client | `/api` | API base URL, fixed at **build time** |

## API

| Method | Path | Description | Success |
| --- | --- | --- | --- |
| GET | `/api/health` | `{ status, uptime, dbState }` | 200 |
| GET | `/api/monitors` | List monitors, newest first | 200 |
| POST | `/api/monitors` | Body `{ "name", "url" }`; runs a first check | 201 |
| DELETE | `/api/monitors/:id` | Remove a monitor | 204 |
| POST | `/api/monitors/:id/ping` | Check now | 200 |

Errors are returned as `{ "error": "message" }`.

## How checks work

- A `GET` request is sent to each URL. A 2xx or 3xx response is `UP`; anything else, including a timeout, is `DOWN`.
- Redirects are not followed, so a URL that redirects counts as `UP` even if its destination is broken. Monitor the final URL if that matters.
- Response time is measured up to the response headers. The body is not downloaded.
- The last 20 results are kept per monitor.
- Average latency on the dashboard includes only services that are `UP`.

## Deploying later

- Build the dashboard with `npm run build` in `client/`; the static files are written to `client/dist/`.
- Either serve them behind a reverse proxy that sends `/api` to the server (keep `VITE_API_BASE_URL=/api`), or set it to the full API URL, such as `https://api.example.com/api`, and set `CLIENT_URL` to the dashboard's origin.
- Inside containers, `localhost` means the container itself. Point `MONGO_URI` at the database host.
- `/api/health` returns 200 whenever the process is alive. For readiness checks, also require `dbState` to be `connected`.
- Run a single server instance. Each instance starts its own scheduler, so replicas would duplicate checks.

## Security

**There is no authentication.** CORS only restricts browsers; it does not protect the API.
Anyone who can reach it can add or delete monitors and make the server request any URL,
including internal network addresses. Keep it on a private network, or add authentication
and outbound network restrictions before exposing it publicly.
