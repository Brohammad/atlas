# Architecture

Inspected from the repo through the closed-form unit (November 2026). Stack actually in `package.json`: Next.js 16.4.6, React 19.3, TypeScript, Tailwind 4.3. The brief's FastAPI, Postgres, NumPy, scikit-learn, Plotly, and Pyodide are not installed. Do not add them to look like the brief.

**Verification baseline (22 November 2026):** `npm test` — 67 passing tests. CI runs that suite on Node 22 (`.github/workflows/ci.yml`).

## Shape

A Next.js App Router site. Lessons are data plus pure functions in `lib/`. Client components render questions, charts, and the one code box. `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Routes that touch `sessionStorage` load their client with `ssr: false`, because the server cannot see that storage.

```
app/                 routes and POST /api/events
components/          sittings and the map
lib/                 math, questions, graders, tests
data/events.jsonl    local only, gitignored
```

There is one deployable service: this app on Vercel, alias `atlas.brohammad.tech`. No worker, no database, no queue.

## Source of truth

| Concern | Where |
|---|---|
| Bowl, step, stability | `lib/descent.ts` |
| Restricted Python step | `lib/step-expr.ts` evaluates a subset in the browser. There is no Python process |
| Line, bias, two inputs, residuals, learning rate, baseline, leak, scale, closed form | `lib/line.ts`, `lib/classical.ts`, `lib/two.ts`, `lib/resid.ts`, `lib/rate.ts`, `lib/baseline.ts`, `lib/leak.ts`, `lib/scale.ts`, `lib/closed.ts` |
| Recommended order | `lib/regression-path.ts` |
| Module inventory | `classicalModules` in `lib/classical.ts`. `status: "open"` is only `regression`. `lessons` counts are inventory metadata. The map does not render them |
| Progress | `sessionStorage` keys listed in `USER_JOURNEYS.md` |
| Events | `lib/browser-log.ts` posts JSON. `app/api/events/route.ts` exports `ALLOWED_EVENT_NAMES`, validates against that set, appends a file locally, and ignores write failures on Vercel |

Tests are `node --experimental-strip-types --test` on the `lib/*.test.ts` files. They recompute the published answers and lock the event allowlist. They do not drive a browser.

## Decisions already embodied, and worth keeping

- Math in TypeScript so a unit cannot drift from its test. A later Flutter client imports the same rules or ports them from these files. It does not grow a second formula.
- Grading in the client for the cohort, with the answer key visible to anyone who reads the bundle. Stated limitation, not an accident to paper over with obscurity.
- One expression language for code, with a behavior check and an exact numeric check. That is enough until a unit needs arrays.
- Closed modules are data for the map's "not open" list, not routes.
- Anonymous events. No account table.

## Defects that are architectural

1. **Production log.** The allowlist includes gradient-descent names (`session_started`, `pre_answer`, …, `lesson_completed`) and ML sitting names (`line_*`, `regression_*`, `two_*`, `resid_*`, `rate_*`, `baseline_*`, `leak_*`, `scale_*`, `closed_*`). The `catch` around `appendFile` is deliberate. Serverless disks do not keep the file. Any metric that cites production events is invented. Local `/review` groups the ML prefixes in `lib/review-log.ts`.
2. **Retention is off the run.** `retentionDue` and `retentionBowl` remain in `lib/descent.ts` and are tested. The lab has no navigable retention stage: a stored `retention` stage loads as `results`. `retention_run` is on the API allowlist for a future station; **no client emits it today** (`sendEvent` call sites in `components/`).
3. **No enforced prerequisite.** Routes are independent. A cleared bias unit links to two inputs, and a cleared two-input unit links to residuals. Nothing stops a learner from opening them in another order.

## What we will not introduce on a hunch

| Proposal | When it becomes rational |
|---|---|
| Postgres or Neon | The pasted-result pilot fails, or progress must survive a second device |
| Auth | Same moment as the database, not before |
| Pyodide | A unit needs NumPy semantics the expression grader cannot score. The step station does not |
| FastAPI | A Python grader has to run off the browser. That is the same trigger as Pyodide, and we would pick one of them |
| Plotly | The loss chart is already a small component. A second chart library for one curve is overhead |
| Redis, microservices, an analytics vendor | Not for 20 people |
| A lesson engine that renders the 140-count inventory | The inventory is not the product. Hand-built units are slow on purpose |

## Change rule

A new unit adds a `lib` module, a test that locks every answer from the raw points, a client sitting, a route, and a card on the map. It does not add a service. If the unit cannot be graded by the existing question runner or the step grader, extend that runner once, in a way the previous units still pass.
