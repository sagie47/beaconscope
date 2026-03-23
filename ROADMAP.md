# BeaconScope Roadmap: Next 4 Weeks

## Objective

Make BeaconScope production-credible as a live SAR operations console:

- stable split deployment for Vercel frontend plus persistent Node backend
- visible source and system health when live feeds degrade
- operator workflows that use the backend action model instead of loose status edits
- stronger search and replay surfaces for incident handling

## Week 1: Deployment Hardening And Source Visibility

Status: `in_progress`

Goals:

- ship split frontend/backend deployment support
- expose live source health in the Infrastructure view
- show whether the app is on websocket live mode or snapshot polling fallback
- surface stream degradation before operators assume the map is empty

Planned work:

1. split deployment support for Vercel plus external backend
2. live snapshot API for polling fallback
3. Infrastructure page source health panel
4. system health summary cards for DB, websocket, polling scheduler, and adapters

Success criteria:

- frontend runs against external backend with `VITE_API_BASE_URL`
- live data still appears when websocket is disabled
- operators can see which upstream feeds are healthy, degraded, or dead

## Week 2: Operator Workflow Integrity

Goals:

- stop treating incident control as a generic status patch
- use the operator actions backend for resolve, dismiss, escalate, and audit trail
- make assignment and notes feel like an incident command workflow

Planned work:

1. wire Incident Drawer actions to operator routes
2. show action history per incident
3. add recent operator activity surface
4. tighten validation and optimistic UI around incident actions

Success criteria:

- all operator actions create auditable backend records
- incident state changes are reflected in the UI without manual refresh
- recent action feed exists for fast review

## Week 3: Search And Intercept Workflow

Goals:

- improve how search planning uses live vessels, aircraft, receivers, and alerts
- make the map usable for dispatch decisions on both desktop and mobile

Planned work:

1. asset and alert layer controls with clearer counts and toggles
2. better search-area and intercept emphasis on the map
3. tighter mobile HUD behavior for the incident command surface
4. preserve focused incident context while operators navigate the feed

Success criteria:

- operators can isolate relevant assets faster
- search-area context stays readable on compact screens
- intercept suggestions are easier to inspect and compare

## Week 4: Replay, Analytics, And Evidence

Goals:

- replace placeholder analytics with live operational metrics
- improve replay and historical audit surfaces
- make the console useful for post-incident review, not just live triage

Planned work:

1. replace mocked analytics values with backend-derived numbers
2. expose source uptime and incident-resolution trends in analytics
3. show operator actions inside replay and incident history
4. add audit/export-friendly incident summary surfaces

Success criteria:

- analytics view stops showing invented static values
- replay and history reflect real operations, not just raw detections
- operators can explain what happened after the incident is closed

## Priority Order

1. deployment and source visibility
2. operator workflow integrity
3. search and intercept workflow
4. replay and analytics

Reason:

- if the system looks empty when feeds are broken, the rest of the product is untrustworthy
- once visibility is fixed, operator actions need to become first-class and auditable
- only then is it worth deepening the map and analytics experience

## Immediate Next Task

Implement Infrastructure source health and system status surfaces using the existing backend endpoints:

- `/api/health`
- `/api/health/sources`
- `/api/health/db`

Expected deliverable:

- new receiver health summary panels
- live source status list
- failure context for degraded streams
