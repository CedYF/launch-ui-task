# Launch Page UI Exercise

**Goal:** Increase activation of new users launching ads by reducing cognitive overload on `/launch` — without removing what power users need.

Everything runs locally on sample data. No accounts or API keys required.

## The task

Today `/launch` exposes every control at once, which overwhelms new users and drops first-launch activation. Redesign and simplify it so more people complete their first launch with confidence:

- **Reduce cognitive overload:** Clear hierarchy and progressive disclosure — keep essentials obvious and tuck advanced controls (variations, UTMs, enhancements, naming, per-ad overrides, Table mode) out of the way until needed.
- **Guide to first launch:** Make it immediately clear what is required vs. optional and what to do next.
- **Confidence before clicking Launch:** Make it obvious what will be created (ads, ad sets, active vs. paused, warnings) before submitting.
- **Clear launch feedback:** Make active launches, partial/failed errors, retries, and drafts easy to scan.

Only `/launch` is in scope (other sidebar tabs are placeholders). We will review the running UI together and do a short follow-up change on the call. No write-up needed.

## Current screens

**Gallery view**

![Gallery view](docs/screenshots/01-gallery-view.png)

**Ad Launches**

![Ad Launches table](docs/screenshots/02-ad-launches.png)

**Table mode**

![Table mode](docs/screenshots/03-table-mode.png)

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
