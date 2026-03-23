# BeaconScope

BeaconScope is a real-time, full-stack beacon monitoring and incident response console. It simulates a global network of receiver stations detecting distress signals from aviation, marine, and personal locator beacons, aggregating them into actionable incidents for search and rescue (SAR) operators.

## Architecture

```mermaid
graph TD
    subgraph Client [Frontend - React/Vite]
        UI[Operations Dashboard]
        Map[Live Map - Mapbox GL]
        Feed[Event Feed]
        Replay[Replay Mode]
        UI --- Map
        UI --- Feed
    end

    subgraph Server [Backend - Express/Node.js]
        API[REST API]
        WS[WebSocket Server]
        Sim[Simulation Engine]
        
        Sim -->|Generates Signals| DB[(SQLite Database)]
        Sim -->|Broadcasts| WS
        API -->|Reads| DB
    end

    Client <-->|HTTP/REST| API
    Client <-->|WebSocket| WS
```

## Features

- **Live Operations Dashboard**: A map-centric view showing real-time incidents, receiver stations, and signal events.
- **Real-Time Telemetry**: WebSockets stream new detections, confidence updates, and incident resolutions instantly.
- **Incident Directory**: Search, filter, and review historical and active incidents.
- **Timeline Replay**: Scrub through the detection history of an incident to see how confidence and estimated position evolved over time.
- **Infrastructure Health**: Monitor the status, packet delay, and heartbeat of the global receiver network.
- **Operational Analytics**: View system performance, active incident counts, and false positive rates.

## Deployment

BeaconScope is no longer a pure single-process Vercel app.

- The React/Vite frontend can be deployed to Vercel.
- The live ingestion adapters, SQLite database, cleanup jobs, and WebSocket server must run on a persistent Node host.
- The frontend is designed to work in two modes:
  - direct same-origin mode for local/full-stack development
  - split frontend/backend mode for Vercel plus an external Node backend

### Frontend on Vercel

Set these environment variables in Vercel:

```bash
VITE_API_BASE_URL=https://your-backend.example.com
VITE_WS_URL=wss://your-backend.example.com
```

If you want to disable WebSockets and rely on snapshot polling instead:

```bash
VITE_API_BASE_URL=https://your-backend.example.com
VITE_WS_URL=disabled
```

The included [`vercel.json`](./vercel.json) rewrites all routes to `index.html` so React Router paths like `/operations` and `/replay/:id` keep working on refresh.

### Persistent backend

Run the Node backend on a host that supports long-lived processes. It is responsible for:

- adapter ingestion
- SQLite persistence
- REST APIs
- WebSocket broadcasting
- scheduled cleanup and health checks

Required environment variables for the backend:

```bash
PORT=3000
ALLOWED_ORIGINS=https://your-vercel-app.vercel.app
LIVE_ASSET_RETENTION_MINUTES=20
```

Because the backend entrypoint is TypeScript, `npm start` now runs `tsx server.ts` so hosts like Railway, Render, Fly, or a VPS can boot the service directly.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide React, React Map GL / Mapbox GL, Recharts, date-fns.
- **Backend**: Express, Node.js, `ws` (WebSockets), `better-sqlite3`.
- **Database**: SQLite (in-memory/file-based for easy setup).

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server (runs both backend and frontend):
   ```bash
   npm run dev
   ```

3. Open `http://localhost:3000` in your browser.

## Split-deployment local smoke test

To simulate a Vercel-style frontend locally:

1. Run the backend:
   ```bash
   npm start
   ```
2. In a second shell, run the frontend against it:
   ```bash
   VITE_API_BASE_URL=http://localhost:3000 VITE_WS_URL=ws://localhost:3000 vite
   ```

If WebSockets are unavailable, the frontend will fall back to polling `/api/live/snapshot` and show `POLLING_MODE` in the connection banner.

## Data Model

- **Beacons**: Physical devices (EPIRB, ELT, PLB) that emit signals.
- **Receiver Stations**: Ground or satellite stations that detect beacon signals.
- **Signal Events**: Individual detections of a beacon by a receiver station.
- **Incidents**: Aggregated signal events representing a localized distress situation. Confidence scores increase as more signals are received.

## Simulation Engine

The backend includes a simulation engine that continuously generates realistic beacon distress signals and receiver detections. It simulates:
- Signal drift (marine beacons moving with currents).
- Confidence score evolution (increasing as more receivers detect the signal).
- Receiver station health (occasional degraded or offline states).
- False positives and test beacon activations.
