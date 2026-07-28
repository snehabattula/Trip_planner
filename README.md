# Wayfarer — AI Trip Planner

Describe a trip in plain language and get back an editable, day-by-day itinerary — not a chat transcript. Wayfarer turns a free-form request into structured JSON via the Gemini API, validates it end to end, and renders it as an interactive planner you can reorder, edit, refine, and save.

Built as a frontend internship take-home assignment.

**Live app:** [trip-planner-bay-nu.vercel.app](https://trip-planner-bay-nu.vercel.app) — note: the backend is on Render's free tier and may take 30-60s to wake up on the first request after being idle.

## Table of contents

- [Overview](#overview)
- [Main features](#main-features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Setup instructions](#setup-instructions)
- [Environment variables](#environment-variables)
- [How the Gemini integration works](#how-the-gemini-integration-works)
- [Structured JSON explanation](#structured-json-explanation)
- [Error-handling approach](#error-handling-approach)
- [Stale-request prevention](#stale-request-prevention)
- [Testing](#testing)
- [Known limitations](#known-limitations)
- [AI usage note](#ai-usage-note)
- [Time spent](#time-spent)
- [Future improvements](#future-improvements)
- [Deployment](#deployment)
- [Demo video](#demo-video)

## Overview

1. The user describes a trip in a textarea (optionally adding destination, dates, travelers, budget, pace, and interests).
2. The React frontend validates the input, then POSTs it to the Express backend.
3. The backend builds a detailed prompt and calls the Gemini API, asking for **JSON only**.
4. The backend parses and validates the response with Zod before ever sending it back to the client.
5. The frontend validates it again independently, then renders it as an interactive itinerary — expandable day cards, draggable stops, inline editing, budget summary, and travel tips.
6. The user can reorder, edit, add, remove, or mark stops complete; ask the AI to refine the whole trip in place; regenerate a single day; and save trips to their browser's local storage.

## Main features

- Free-form trip description + optional structured fields (destination, days, dates, travelers, budget level, travel pace, interest chips) with clickable sample prompts
- AI-generated trip overview: title, destination, day count, traveler count, travel style, budget level, summary, estimated budget range, travel tips, and warnings
- Day-by-day itinerary as expandable accordions, each stop showing time, category, description, duration, cost, travel time from the previous stop, tips, and a Google Maps link
- Full interactive editing: drag-and-drop reordering (dnd-kit, mouse + keyboard), edit/add/remove stops via modals, remove-with-undo toast, mark-complete checkboxes, per-stop notes, reset-to-original
- AI refinement ("Make Day 2 less crowded") that rewrites the whole itinerary in place — no chat log, just the updated plan
- Per-day "Regenerate this day" that only touches that one day
- Robust error handling for network failure, AI/API failure, rate limits, malformed/empty/fenced JSON, timeouts, and backend-unavailable — always a friendly message with Retry / Edit request / Start over, never a stack trace
- Stale-response protection: an in-flight request is aborted and ignored the moment a newer one starts
- Saved trips in `localStorage` — save, rename, reload, delete, clear all — with both the original AI output and the current edited version kept
- Responsive, accessible UI: mobile-first layout, keyboard-operable accordions/drag handles, focus-trapped modals with Escape-to-close, labeled form fields

## Screenshots

*(Add screenshots/GIFs here before submitting — e.g. the empty state, a generated itinerary, the edit-stop modal, and the mobile layout. None are committed yet.)*

## Tech stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Hook Form, Zod, dnd-kit, Lucide React, Sonner, Vitest + React Testing Library

**Backend:** Node.js, Express 5, Gemini API (`@google/genai`), Zod, dotenv, CORS, Vitest — written in **plain JavaScript** (no TypeScript on the backend, by request; the frontend keeps TypeScript)

**Storage:** Browser `localStorage` — no database, no authentication

## Architecture

```text
trip_planner/
├── client/                        React + TypeScript (Vite)
│   └── src/
│       ├── components/
│       │   ├── layout/            Header, Footer
│       │   ├── trip-form/         TripForm, InterestChips, ExamplePrompts
│       │   ├── itinerary/         TripOverview, DayAccordion, StopCard,
│       │   │                      SortableStop, EditStopModal, AddStopModal
│       │   ├── states/            EmptyState, LoadingState, ErrorState
│       │   ├── common/            Modal (shared a11y dialog shell)
│       │   ├── BudgetSummary.tsx, TravelTips.tsx, RefinementForm.tsx,
│       │   └── SavedTrips.tsx
│       ├── hooks/                 useTripEditor, useTripGenerator,
│       │                          useAbortableAction, useSavedTrips,
│       │                          useLocalStorage
│       ├── schemas/tripSchema.ts  Zod schemas (trip data + all forms)
│       ├── services/tripApi.ts    fetch wrapper (abort + timeout + envelope)
│       ├── types/trip.ts          Editor-augmented types, API types
│       ├── utils/                 normalizeTrip, mergeTripEditorState,
│       │                          calculateBudget, reorderStops,
│       │                          createMapUrl, buildTripPreferences
│       └── mocks/mockTrip.ts      Static fixture used during Stage 1 + tests
│
└── server/                        Express (plain JavaScript, ESM)
    └── src/
        ├── routes/                generateTrip, refineTrip, regenerateDay
        ├── services/geminiService.js   Calls Gemini, timeout + error mapping
        ├── prompts/               generateTripPrompt, refineTripPrompt,
        │                          regenerateDayPrompt, jsonContract (shared)
        ├── schemas/               tripSchema.js (mirrors client),
        │                          requestSchema.js (request body validation)
        ├── middleware/errorHandler.js  Single place that writes error JSON
        └── utils/                 parseGeminiResponse, apiError, asyncHandler
```

The frontend and backend each define **their own independent copy** of the trip Zod schema — the backend never trusts the client, and the client never trusts the backend/AI. This was a deliberate choice over sharing a schema package: it's a small enough shape that duplication is cheap, and it keeps each side able to validate without a build-time dependency on the other.

### Key design decisions

- **`useTripEditor`** owns all itinerary edit state (reorder, edit, add, remove/restore, complete, reset) client-side, independent of the network layer. `originalTrip` is kept untouched so "reset to original" always has something to restore to.
- **Regenerate-day is a code-level merge, not a trust exercise.** The backend asks Gemini for just the *one* regenerated day (a smaller, more reliable prompt) and merges it into the full trip in code — so the AI can never silently rewrite other days, no matter what it returns.
- **Refine/regenerate responses preserve "completed" checkmarks.** They come back as fresh AI output, so normalizing them naively would reset every stop's completed state. `mergeTripEditorState` carries `completed` over by stop id instead.
- **`.catch()` is used narrowly in the Zod schemas** — only for the fields the brief calls non-critical (tips, warnings, notes, travel time). Everything else, including numeric fields, has no fallback, so a missing title or a wrong-typed cost fails validation and rejects the response, rather than silently coercing bad data into something that renders wrong.

## Setup instructions

Requires Node.js 20+.

```bash
git clone <this-repo>
cd trip_planner
```

**Backend:**

```bash
cd server
npm install
cp .env.example .env
# edit .env and paste in a Gemini API key from https://aistudio.google.com/apikey
npm run dev
```

**Frontend** (in a second terminal):

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend expects the backend at `http://localhost:5000` by default (see `client/.env.example`).

## Environment variables

**`server/.env`** (copy from `server/.env.example`):

```env
GEMINI_API_KEY=
GEMINI_MODEL=gemini-flash-latest
PORT=5000
CLIENT_URL=http://localhost:5173
```

- `GEMINI_API_KEY` — required. Get one from [Google AI Studio](https://aistudio.google.com/apikey). Never committed — `.env` is gitignored.
- `GEMINI_MODEL` — override if you have access to a different/newer Gemini model.
- `CLIENT_URL` — used for the CORS allow-list.

**`client/.env`** (copy from `client/.env.example`):

```env
VITE_API_BASE_URL=http://localhost:5000
```

## How the Gemini integration works

1. The client sends free text + optional structured preferences to `POST /api/trips/generate`.
2. The backend builds a prompt (`server/src/prompts/generateTripPrompt.js`) that embeds the traveler's request, any structured preferences, and a shared JSON contract (`prompts/jsonContract.js`) describing the exact required shape and a list of rules (realistic sequencing, meal/rest breaks, budget-awareness, no fabricated availability/bookings, stable unique ids, empty arrays instead of omitted fields, etc.).
3. `geminiService.js` calls `@google/genai`'s `models.generateContent` with `responseMimeType: "application/json"`, racing it against a manual 30-second timeout (the SDK's own `httpOptions.timeout` is currently unreliable, so a manual `Promise.race` guarantees the Express response always completes).
4. The raw text response is defensively stripped of markdown code fences (`parseGeminiResponse.js`) and `JSON.parse`d.
5. The parsed JSON is validated with the server's Zod `tripSchema`. Only on success does the route respond with `{ success: true, data }`.
6. `refineTrip` and `regenerateDay` follow the same call → parse → validate pipeline, with prompts built from the *current* trip state (so user edits aren't lost) plus the traveler's instruction or the target day.

The Gemini API key is **only ever used server-side** — it's never sent to or exposed in the browser.

## Structured JSON explanation

Both client and server share the same conceptual shape (defined independently in `client/src/schemas/tripSchema.ts` and `server/src/schemas/tripSchema.js`):

```text
Trip
├── tripTitle, destination, numberOfDays, numberOfTravelers
├── travelStyle, budgetLevel, currency, summary
├── estimatedBudget { minimum, maximum }
├── days[]
│   └── Day { id, dayNumber, title, summary, estimatedDailyCost, stops[] }
│       └── Stop { id, time, title, category, description, durationMinutes,
│                  estimatedCost, travelMinutesFromPrevious, tips[], notes }
├── travelTips[]
└── warnings[]
```

Validation philosophy: **critical identity fields reject, everything else defaults.**

| Rejected (no fallback) | Defaulted (non-critical) |
|---|---|
| Missing trip title | Empty `tips` / `warnings` arrays |
| Missing destination | Empty `notes` |
| No days / empty days array | Zero `travelMinutesFromPrevious` |
| `days` not an array | |
| Missing stop title | |
| Wrong data type on a required field (e.g. cost as a string) | |

One subtlety worth calling out: `.catch()` on an *array of objects* (like `stops`) would silently replace the **entire array** with `[]` if even one item inside it failed validation — discarding every valid stop in that day instead of rejecting. So `.catch()` is only ever used on arrays of primitives (`tips`, `warnings`) or on genuinely optional scalar fields, never on `stops` or `days`.

## Error-handling approach

Every failure mode is caught and turned into `{ success: false, error: { code, message } }` — never a raw stack trace or exception:

- **Client-side:** `tripApi.ts` catches network failures, non-JSON responses, and malformed response shapes, always resolving to the same envelope shape so callers never need a separate try/catch path.
- **Server-side:** a single `errorHandler` middleware is the only place that writes an error response. Custom `AppError`s map to their own status/code; malformed JSON request bodies are caught explicitly; anything unexpected is logged server-side only and returned as a generic `INTERNAL_ERROR` (500).
- **AI-specific failures** (rate limit → `429 RATE_LIMITED`, timeout → `504 TIMEOUT`, empty/invalid/fenced response → `502 INVALID_AI_RESPONSE`, missing API key → `503 AI_SERVICE_ERROR`) are each mapped to a distinct code with a friendly message.
- **UI:** `ErrorState` shows the server's message plus Retry / Edit request / Start over actions. Duplicate submissions are prevented by disabling the Generate button while a request is in flight.

## Stale-request prevention

`useAbortableAction` (used by generate, refine, and regenerate-day) implements this in one place:

1. Starting a new request first calls `.abort()` on any previous `AbortController` for that same action.
2. Each call is stamped with an incrementing request id.
3. When a response arrives (or the promise rejects), the id is checked against the latest one before touching state — so even if an aborted request's promise still resolves (network buffering doesn't guarantee instant cancellation), its result is silently discarded rather than overwriting newer state.
4. `AbortError`s are treated as a cancellation (status returns to `idle`), not a failure.
5. `tripApi.ts` additionally combines the caller's abort signal with a hard 45-second `AbortSignal.timeout`, so a hung server can never leave a request pending forever.

This is covered directly in `useAbortableAction.test.ts`, including a test that a stale response resolving *after* a newer request already completed does not overwrite the newer state.

## Testing

```bash
cd client && npm test     # Vitest + React Testing Library
cd server && npm test     # Vitest
```

Covers: Zod validation (accept/reject/default rules on both client and server), budget calculation, stop reordering, remove + undo, `useLocalStorage`, the stale-response guard, `tripApi` error-envelope handling, `parseGeminiResponse` (plain/fenced/invalid/empty JSON), request-schema validation, and `errorHandler` (correct status/code mapping, and that it never leaks a raw error message).

## Known limitations

- Itineraries are AI-generated and may contain inaccuracies, outdated details, or implausible pairings.
- Prices, opening hours, and availability are estimates only — never treated or presented as guaranteed or booked.
- The app does not verify anything against a live travel/maps/pricing API; the Google Maps link is a search query, not a verified location.
- Travel time between stops is an AI estimate and does not reflect real-time traffic.
- Saved trips live only in the browser's `localStorage` — clearing browser data deletes them, and they don't sync across devices or browsers.
- No user accounts or authentication — anyone with access to the browser can see/edit saved trips.
- Gemini free-tier rate limits may cause `RATE_LIMITED` errors under heavy use. Notably, the free tier for this model is capped at **20 requests per day, total** (`GenerateRequestsPerDayPerProjectPerModel-FreeTier`) — easy to exhaust during active testing/demoing. It resets at midnight Pacific Time; usage can be checked at [ai.dev/rate-limit](https://ai.dev/rate-limit).
- The regenerate-day prompt sends the whole current trip as context (for accurate "avoid duplicating other days" behavior); very long itineraries increase prompt size and latency.

## AI usage note

This project was built with **Claude Code** (Anthropic) as an active pair-programming tool throughout — not just for a single generated draft. Specifically, it was used for:

- **Brainstorming & architecture** — component/hook boundaries, the client+server dual-schema validation approach, the code-level merge strategy for regenerate-day, and the request-id + AbortController pattern for stale-response prevention.
- **Code generation** — essentially all component, hook, schema, route, and prompt-builder code was written by Claude Code based on the assignment brief and follow-up direction.
- **Debugging** — Claude Code wrote a test suite that then caught two real bugs it had introduced: a stale-closure bug in the remove/undo toast (the "Undo" button silently did nothing because it closed over hook state from before a React state update flushed) and an over-broad use of Zod's `.catch()` that would have silently discarded a day's stops instead of rejecting an AI response with a missing stop title. Both were found via testing, root-caused, and fixed in this session, not left as follow-up items.
- **Prompt design** — the three Gemini prompt builders and the shared JSON-contract text were drafted by Claude Code from the brief's requirements and refined for clarity.
- **Documentation** — this README.

Everything Claude Code produced was reviewed, run, and tested against a live browser session (including drag-and-drop, modal focus-trapping/Escape handling, remove/undo, saved-trips CRUD, and error states) before being accepted, rather than accepted unread. Research on the current `@google/genai` SDK surface (method names, timeout config, error shape) was done via live web search rather than relying on possibly-outdated training knowledge, specifically to avoid guessing at an API that may have changed.

## Time spent

Built across three explicit stages in one extended session:

1. **Stage 1 — architecture, types, mock UI:** scaffolding, Zod schemas, and the full interactive itinerary UI running on static mock data, verified in-browser before any backend existed.
2. **Stage 2 — backend + Gemini integration:** Express API, prompt design, error handling, and wiring the frontend to real network calls with abort/stale-response protection — then converted from TypeScript to plain JavaScript (and from CommonJS to ESM, to fix a test-time module-identity bug) partway through per a mid-project direction change.
3. **Stage 3 — tests, accessibility pass, documentation:** ~65 Vitest tests across both packages, a modal focus-trap fix, and this README.

Given the scope (full-stack app, ~50+ source files, structured AI integration, and a test suite), this reflects a similar level of effort to what the brief's "eight-hour priority plan" describes for a focused build, done with AI assistance rather than solo.

## Future improvements

- Real end-to-end test coverage with a mocked Gemini client (integration tests for the routes, not just unit tests for the pieces).
- Dark mode.
- Export itinerary to PDF or a shareable link.
- Optional real-time currency conversion via a proper FX API (explicitly not done now — no fake conversion).
- Multi-city trips (right now a trip is a single destination).
- Server-side rate limiting / request size auditing beyond the current body-size cap.

## Deployment

- Frontend (Vercel): [trip-planner-bay-nu.vercel.app](https://trip-planner-bay-nu.vercel.app)
- Backend (Render): `https://trip-planner-wmwi.onrender.com`

Note: the backend runs on Render's free tier, which spins the service down after a period of inactivity. The first request after being idle can take 30-60 seconds to wake up — that's expected, not a bug.

## Demo video

*Add a short screen recording link here (e.g. Loom) walking through: describing a trip, the generated itinerary, editing/reordering, refining, saving a trip, and an error state.*
