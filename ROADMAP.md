# BeaconScope Next 30 Days

## Objective

Turn BeaconScope from a credible live-demo console into an operationally trustworthy mixed live/sim incident console.

## Ranked roadmap

| Rank | Outcome | Why now | Success signal |
| --- | --- | --- | --- |
| 1 | Operators can see ingest health, feed failures, and scheduler backoff in one place | The backend already exposes `/api/health` and `/api/health/sources`, but the UI does not surface them. That makes live failures look like silent product bugs. | `/health` shows system overall, source status, polling state, and websocket delivery at a glance |
| 2 | Operators can triage incidents with a real command workflow, not just resolve/dismiss | Operator action APIs exist, but the UI only exposes a thin subset and does not show action history. | Incidents can be acknowledged, escalated, annotated, assigned, and reviewed with a visible action log |
| 3 | Live data feels trustworthy because age, source, and staleness are obvious | Mixed live/sim modes and snapshot fallback now exist, but the user cannot quickly tell what is stale, simulated, or degraded. | Assets, alerts, and incidents show source, freshness, and degraded-state indicators in the main console |
| 4 | Replay becomes useful for after-action review, not just timeline playback | Replay infrastructure exists, but it omits operator actions and broader context. | Replay includes command events, alert overlays, and incident outcome summary |
| 5 | Production deployment becomes repeatable and supportable | Split deployment is now possible, but still needs stronger operational guidance and validation. | Runbook, environment validation, and deployment health checks make live rollout predictable |

## 4-week sequence

### Week 1

Enable operators to trust the live ingest stack.

- Surface system health, source health, websocket delivery, and polling status in the UI
- Add a durable roadmap document to the repo
- Use the infrastructure page as the operational entrypoint for diagnosing live-feed problems

### Week 2

Enable incident command rather than passive monitoring.

- Expand the incident drawer into a proper triage workflow
- Expose operator actions history and structured status changes
- Make notes, assignment, and escalation visible and reviewable

### Week 3

Improve trust in the live picture.

- Show stale/simulated/degraded state on map entities and event feed entries
- Add source and age filters for incidents, alerts, and live tracks
- Clarify when the UI is running on websocket vs polling fallback

### Week 4

Make BeaconScope usable for review and production handoff.

- Enrich replay with operator actions and alert context
- Add a deployment checklist and runtime validation for live mode
- Tighten failure handling around missing credentials and unhealthy adapters

## First implementation task

Build the source operations panel on `/health`.

Why this is first:

- It is already supported by existing backend routes.
- It closes the largest current observability gap for live data.
- It is small enough to ship immediately without blocking other work.

Relevant code:

- `server/api/routes/health.ts`
- `server/ingestion/adapters/sourceHealthService.ts`
- `server/ingestion/adapters/pollingScheduler.ts`
- `src/features/receivers/components/ReceiverHealthView.tsx`
