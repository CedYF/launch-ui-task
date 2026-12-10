# Launch Page UI Exercise

**Goal:** Increase activation of new users launching ads by reducing cognitive overload on `/launch` — without removing what power users need.

Everything runs locally on sample data. No accounts or API keys required.

## The task

Today `/launch` exposes every control at once, which overwhelms new users and hurts first-launch activation. Redesign and simplify it so more people launch their first ads with confidence, while keeping power-user capabilities intact.

Only `/launch` is in scope (other sidebar tabs are placeholders). We will review the running UI together and do a short follow-up change on the call. No write-up needed.

## Current screens

**Launch view**

![Launch view](docs/screenshots/01-gallery-view.png)

**Ad Launches**

![Ad Launches table](docs/screenshots/02-ad-launches.png)

## Run

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000/launch`.

Before submitting, check:

```bash
pnpm typecheck && pnpm test && pnpm build
```
