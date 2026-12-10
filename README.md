# Launch Page UI Exercise

Improve the `/launch` UI so it feels **clear and approachable for new users**, without removing what power users need.

Everything runs locally on sample data. No accounts or API keys required.

## The task

Today `/launch` shows every control at once, which overwhelms new users. Redesign and simplify it so a first-time user can confidently launch a batch of ads:

- **Clearer flow:** Make it obvious where to start, what is required vs. optional, and what happens next.
- **Less clutter:** Keep essential fields front and center; tuck advanced controls (variations, UTMs, enhancements, naming, per-ad overrides, Table mode) cleanly out of the way until needed.
- **Confidence before launch:** Show clearly what will be created (ads, ad sets, active vs. paused, warnings) before clicking **Launch**.
- **Readable launch history:** Make running batches, partial/failed errors, retries, and drafts easy to scan.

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
