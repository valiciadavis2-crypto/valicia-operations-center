# Modular Build Foundation

## Pre-change architecture audit

The Operations Center currently runs as a static React app from `index.html`.
Startup loads React, ReactDOM, Babel standalone, and Supabase in the browser,
then fetches and compiles `src/app.jsx` at runtime.

Lazy sections are also browser-compiled through `window.loadValiciaSection`.
The largest startup and navigation costs are:

- `src/app.jsx`, which is still the main shell and shared behavior surface.
- Browser-side Babel compilation before React can render the app.
- Large on-demand section files, especially Government and Vee AI.
- Duplicate or transitional section surfaces that still require careful QA before removal.

## Current bottlenecks

1. Browser-side Babel blocks startup and section activation.
2. The app shell still owns shared data, persistence, helpers, and multiple feature surfaces.
3. Lazy loading is runtime string fetching instead of build-time code splitting.
4. Government is correctly lazy-loaded, but its legacy block remains commented in `src/app.jsx` until manual browser QA proves the section implementation end to end.
5. Revenue has a section file but remains intentionally dormant in the live render path.

## Foundation decision

Do not switch the live app to Vite in this sprint. The safe first step is to add
Vite-ready architecture scaffolding beside the current static app while keeping
the existing `npm run build`, `index.html`, route gates, local mode, Supabase
behavior, and section loader unchanged.

## Target feature boundaries

- `src/features/government/`
- `src/features/hr-consulting/`
- `src/features/vee/`
- `src/features/driven-by-dezign/`
- `src/features/revenue/`

## Target shared services

- `src/shared/auth/`
- `src/shared/storage/`
- `src/shared/supabaseClient/`
- `src/shared/opportunities/`
- `src/shared/ai/`
- `src/shared/notifications/`
- `src/shared/ui/`
- `src/shared/date/`

## Migration sequence

1. Keep the current static runtime stable.
2. Finish manual Government browser QA.
3. Remove the commented legacy Government block only after QA passes.
4. Move pure shared helpers into `src/shared/*` one service at a time.
5. Convert feature modules to build-time imports after their helpers are no longer dependent on globals.
6. Switch the live build to Vite only after Home and Government run through the Vite entry without behavior drift.

## Do not change in this sprint

- Do not activate Revenue.
- Do not change Supabase schema or persistence behavior.
- Do not move Government business logic.
- Do not remove the commented Government legacy block.
- Do not alter local/demo mode semantics.
- Do not touch AI product suggestion behavior.

## Vite scaffold compatibility shim

The first runnable scaffold step is `npm run validate:vite`. It creates
`dist-vite/` without changing the production `dist/` build.

The scaffold keeps React, ReactDOM, and Supabase as browser globals for now,
but moves JSX compilation out of the browser by precompiling:

- `src/app.jsx` to `dist-vite/src/app.prebuilt.js`
- section files to `dist-vite/src/sections/*.js`
- `src/utils/opportunity-intake.jsx` to `dist-vite/src/utils/opportunity-intake.js`

`src/main.vite.jsx` provides the minimum compatibility shim expected by the
current shell:

- real ES module import of `src/shared/date/index.js`
- `window.ValiciaDate`
- real ES module import of `src/shared/auth/index.js`
- `window.ValiciaAuth`
- real ES module import of `src/shared/storage/index.js`
- `window.ValiciaStorage`
- real ES module import of `src/shared/notifications/index.js`
- `window.ValiciaNotifications`
- real ES module import of `src/shared/opportunities/index.js`
- `window.ValiciaOpportunities`
- real ES module import of `src/shared/supabaseClient/index.js`
- `window.ValiciaSupabaseClient`
- real ES module import of `src/shared/ui/index.js`
- `window.ValiciaUi`
- `window.VALICIA_SECTION_SOURCES`
- `window.VALICIA_LOADED_SECTIONS`
- `window.loadValiciaSection(key)`
- real ES module import of `src/shared/ai/index.js`
- `window.ValiciaAi`

This keeps the current lazy-loaded page behavior while removing
`Babel.transform` from the parallel scaffold browser path.

`src/shared/date` is the first shared service wired as a real module import in
the Vite scaffold. The live static app still uses its existing in-file date
helpers, so production behavior is unchanged.

`src/shared/date` also has the first limited production-path import. The live
static shell loads `./src/shared/date/index.js` with a native browser module
import while leaving `index.html`, browser-side Babel, and existing helper
definitions in place. The Home/HR renewal lookahead window now calls the shared
`addDays` helper through `sharedAddDays(today, 60)`, with the original
`addDays` helper as fallback. The second limited production-path import also
uses `sharedAddDays(today, 15)` for the HR invoice generator's default draft
invoice due date. The first display-helper import uses `sharedDueLabel` for the
Universal Opportunity Engine deadline label, with the original `dueLabel`
helper as fallback. The final pre-QA date import uses `sharedCurrentDate(today)`
for the backup export filename date while preserving the already-captured app
`today` value. These are low-risk because they are pure date calculations,
display strings, or filename output strings, have parity validation against the
legacy app calculation, and do not touch Government, Vee, Revenue activation,
Supabase, persistence, scoring, sorting, filters, reminders, opportunity data,
daily discovery, or workflow files.

`src/shared/auth` is wired as a real module import in the Vite scaffold for
pure auth/session helpers only. It can normalize session-shaped data, read a
session user/email safely, report authenticated state, classify local/demo/
Supabase mode from config-shaped input, and wrap auth calls with a fallback.
The live static app still owns session loading, auth listeners, sign-in,
sign-up, sign-out, and demo/real-mode branching inside `src/app.jsx`.

`src/shared/storage` is the second shared service wired as a real module import
in the Vite scaffold. It provides safe text and JSON localStorage helpers for
missing storage, parse failures, failed writes/removes, fallback defaults, and
optional namespaced keys. The live static app still uses its existing in-file
localStorage logic, so production persistence behavior is unchanged.

`src/shared/notifications` is wired as a real module import in the Vite scaffold
for pure toast/status/message formatting only. It normalizes message strings,
status names, success/error text, toast-shaped objects, and safe notification
callbacks without touching production banners or runtime state. The live static
app still owns `notice`, `error`, `setNotice`, `setError`, `Banner`, loading
messages, and section-specific status copy inside `src/app.jsx` and section
files.

`src/shared/opportunities` is wired as a real module import in the Vite scaffold
for pure opportunity normalization and conservative capital-aware helper logic
only. It can normalize opportunity-shaped records, deadlines, capital amounts,
status text, list inputs, and universal opportunity stats for scaffold tests.
The live static app, Government section, and daily discovery script still own
all production opportunity discovery, scoring, persistence, and workflow
behavior.

`src/shared/ai` is wired as a real module import in the Vite scaffold for pure,
generic prompt/text utilities only. It can normalize prompt text, truncate text,
join prompt sections, format context, extract plain text, and safely wrap local
helper calls. It does not include business-specific AI instructions and is not
wired into production AI calls.

`src/shared/ui` is wired as a real module import in the Vite scaffold for pure,
non-rendering UI helpers only. It normalizes class-name joins, badge variants,
status labels, and priority labels without creating or moving React components.
The existing `src/shared/ui/index.jsx` component helpers, plus production UI
components and markup in `src/app.jsx` and section files, remain untouched.

`src/shared/supabaseClient` is the third shared service wired as a real module
import in the Vite scaffold. It is a compatibility adapter that reads only
existing browser globals such as `window.supabase` and `window.VALICIA_ENV`,
then fails gracefully when Supabase or config is missing. The live static app
still creates and uses its Supabase client inside `src/app.jsx`, so production
auth, local/demo mode, real-mode persistence, and table access behavior are
unchanged.

## Browser globals in `src/app.jsx`

The current shell still depends on these browser/global surfaces:

- `React`
- `ReactDOM`
- `window`
- `window.supabase`
- `window.VALICIA_ENV`
- `window.loadValiciaSection`
- `window.VALICIA_SAM_GOV_API_KEY`
- `document`
- `localStorage`
- `fetch`
- `URL`
- `Blob`
- `FileReader`
- `confirm`

These globals are why the scaffold uses a compatibility shim instead of
immediately converting the app to pure ES module imports.

After the date-service step, the date helpers are available to the scaffold as
`window.ValiciaDate`. After the first production-path import, the live shell may
also populate `window.ValiciaDate` from `./src/shared/date/index.js`, but the
live shell still owns `currentDate`, `currentDateTime`, `addDays`,
`addBusinessDays`, `daysUntil`, and `dueLabel` as local fallback behavior. Only
the Home/HR renewal lookahead and HR invoice draft due-date uses of `addDays`
and the Universal Opportunity Engine deadline display use of `dueLabel` have
moved to shared date helpers. The backup export filename also uses shared
`currentDate` against the existing captured `today` value. Broader replacement
should wait for manual browser QA and one-helper-at-a-time parity checks.

After the auth-helper step, pure auth helpers are available to the scaffold as
`window.ValiciaAuth`, but `src/app.jsx` still owns `authLoading`, `session`,
`demoMode`, `realMode`, `AuthGate`, Supabase auth subscriptions, sign-in,
sign-up, sign-out, and all owner-scoped write behavior. Those should not move
until manual browser QA verifies Home, Government, local mode, and real
Supabase mode through the Vite path.

After the storage-service step, safe storage helpers are available to the
scaffold as `window.ValiciaStorage`, but the live shell and section files still
own their direct `localStorage` reads/writes for `vshr-data`,
`vshr-government-data`, `vshr-funding-data`, `vshr-supabase-config`,
`vshr-maker-product-pipeline`, Vee content requests, and
`valicia-sam-gov-api-key`. Those should be replaced only after the production
app has a safe module import path and browser QA coverage for persistence.

After the notifications-helper step, formatting helpers are available to the
scaffold as `window.ValiciaNotifications`, but production notification behavior
still belongs to `src/app.jsx` and feature sections. Do not migrate `Banner`,
global `notice`/`error` state, Government intake status messages, or Supabase
error handling until manual browser QA proves the Vite path for Home,
Government, local mode, and real Supabase mode.

After the opportunities-helper step, pure opportunity helpers are available to
the scaffold as `window.ValiciaOpportunities`, but `src/app.jsx`,
`src/sections/government.jsx`, `src/sections/revenue.jsx`, and
`scripts/daily_opportunity_discovery.js` still own live source adapters,
Government scoring, Top Matches, Universal Opportunities aggregation, daily
automation output, and persistence boundaries. Do not wire these helpers into
Government or production discovery until Government manual browser QA passes.

After the AI-helper step, generic prompt/text helpers are available to the
scaffold as `window.ValiciaAi`, but production AI behavior remains owned by
`src/app.jsx`, `src/sections/government.jsx`, `src/sections/vee_ai.jsx`,
`src/sections/revenue.jsx`, and workflow exports. Do not migrate AI product
suggestions, Government AI Fit Review, Vee Agent 4 drafts, outreach drafting,
or production AI workflows until manual browser QA proves the Vite path and the
specific workflow has its own behavior-preserving migration plan.

After the UI-helper step, non-rendering helpers are available to the scaffold as
`window.ValiciaUi`, but production class names, badge markup, `Title`, `Metric`,
`Splash`, `Banner`, modal markup, tables, cards, tabs, and section-specific
rendering remain owned by `src/app.jsx`, `src/shared/ui/index.jsx`, and the
section files. Do not migrate React components or shared rendering until manual
browser QA proves Home, Government, local mode, and real Supabase mode through
the Vite path.

After the Supabase-client adapter step, safe Supabase helpers are available to
the scaffold as `window.ValiciaSupabaseClient`, but the live shell still owns
`loadConfig()`, `saveConfig()`, `makeSupabase()`, auth session management,
demo/real-mode branching, table queries, storage-bucket calls, and Government
persistence. Those should not be migrated until manual browser QA proves Home,
Government, and real Supabase mode through the Vite path.

## Government blockers under Vite

Government is not blocked by the scaffold file serving path: the scaffold
prebuilds and serves both `src/utils/opportunity-intake.js` and
`src/sections/government.js`.

Government is still blocked from being declared production-ready under Vite by:

1. Manual browser QA has not completed in this environment.
2. The commented legacy Government block remains in `src/app.jsx` by design.
3. Government still relies on shared globals and app-shell persistence helpers
   that have not been converted to production module imports.
4. Real Supabase mode requires authenticated browser testing against a configured
   Supabase project.

Do not remove the legacy Government block or switch Government to an ES module
feature entry until these blockers are cleared.

## Before and after startup

Current production startup:

1. Browser loads React, ReactDOM, Babel standalone, and Supabase.
2. Browser fetches `src/app.jsx`.
3. Browser runs `Babel.transform` on the app shell.
4. Browser renders Home after the transformed shell executes.
5. Lazy sections are fetched and Babel-compiled in the browser.

Parallel scaffold startup:

1. `npm run validate:vite` precompiles the shell and section files.
2. Browser loads React, ReactDOM, Supabase, and `src/main.vite.js`.
3. `src/main.vite.js` installs the section loader compatibility shim.
4. Browser loads `src/app.prebuilt.js`.
5. Lazy sections are loaded as prebuilt scripts instead of browser-compiled JSX.
