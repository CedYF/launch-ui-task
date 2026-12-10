# Bulk Ad Launcher — Frontend UI Exercise

Complete this offline task before the call: **redesign and simplify the `/launch` page so it feels approachable and clear for new users without removing power-user capabilities.**

Everything runs locally on sample data — no accounts, API keys, or external services are required, and no real ads are created.

## The problem

Performance marketers use `/launch` to launch batches of ad creatives across Meta and TikTok ad sets. Today the screen exposes almost every control at once:

- Account selector, account defaults, Facebook Page / Instagram profiles, and Gallery vs. Table mode
- Destination Ad Set search, multi-select, refresh, and quick Ad Set / Campaign duplication
- Shared Ad Setup (primary text variations, headlines, description, CTA, active/paused toggle, website URL, UTM parameters + dynamic tokens, display link, pixel/tracking, copy templates, enhancements, naming rules)
- Creatives panel (ad type picker, drag-and-drop or library modal, per-ad copy overrides, phone preview, save draft, schedule, launch)
- Recent Launches (`Ad Launches`, `Launch Drafts`, `Scheduled Ads`, `Duplicates`, filters, batch details, and retry flows)

Experienced marketers rely on these workflows, but **first-time and newer users find the page overwhelming**: it is hard to tell where to start, what is required vs. optional, which settings are shared across all ads vs. customized per ad, and what will actually happen when clicking **Launch**.

## Offline task

Improve the UI of `/launch` so a **new user** can confidently launch their first batch in minutes — while keeping the advanced workflows accessible for experienced users.

Focus on:

1. **Less overwhelming first impression:** Establish a clear visual hierarchy and logical flow so new users immediately know the steps from start to launch.
2. **Progressive disclosure:** Keep essential controls front and center, and tuck secondary/power-user options (variations, UTMs, display links, enhancements, naming rules, per-ad overrides, Table mode) cleanly out of the way until needed.
3. **Clear pre-launch feedback:** Make it obvious what will be created (how many ads, which ad sets, active vs. paused, any warnings or missing fields) before clicking **Launch**.
4. **Actionable launch history:** Make running launches, partial/failed batches, and recovery actions (inspecting errors, retrying, loading drafts) easy to scan and understand.

Only `/launch` (and its panels/modals/table) is in scope — other sidebar tabs intentionally open an out-of-scope notice. You are free to rethink layout, copy, components, states, and interactions.

## Live follow-up

After reviewing your submission together, we will ask you to make a focused follow-up change to what you built during the call.

## Run locally

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000/launch` (or whichever port Next.js prints).

To verify before submitting:

```bash
pnpm typecheck && pnpm test && pnpm build
```

We will review the running UI together; no long write-up is needed.

## Project structure

- `app/(dashboard)/launch/page.tsx` — Entry route for `/launch`
- `components/sidebar/` — Navigation rail and Launch sidebar
- `components/launch/` — Launch header, Ad Sets, Ad Setup, Ads gallery, Table mode, modals, and Ad Launches table
- `lib/mock/` — Sample accounts, ad sets, creatives, templates, drafts, launch history, and helpers
- `public/creatives/` — Local sample creative images
