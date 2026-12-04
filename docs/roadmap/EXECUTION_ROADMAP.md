# Execution roadmap

Milestone 0 is done. Milestone 1 analytics and linking are in the tree. Facilitated Pilot 001 is in `docs/pilot/PILOT_001_REGRESSION.md`. The open regression path ends at target leakage. The next product step is the cohort, not another unit. Dates are deliberately absent. The cohort gates in `PRODUCT_METRICS.md` are the clock.

**Verification baseline (4 December 2026):** `npm test` — **74** passing tests (thirteen `lib/*.test.ts` files, including full `ALLOWED_EVENT_NAMES` coverage in `lib/events.test.ts`, the ten-step path in `lib/regression-path.test.ts`, and ML session grouping in `lib/review-log.test.ts`). Facilitated protocol: `docs/pilot/PILOT_001_REGRESSION.md` still ends at target leakage.

Complexity is S (a sitting or less), M (a few sittings), L (a new subsystem). Priority P0 blocks the cohort. P1 is the next learning gain. P2 waits on a gate.

## Milestone 0 — shipped

Playable line, gradient-descent lab, bias unit with a graded step, two-input unit, residual unit, **learning-rate unit**, map that does not invent lessons, phone layout, production deploy. 41 node tests as of 14 November 2026. Preserved as-is unless a task below names the file.

## Milestone 1 — make a pilot possible

| Id | Area | Description | User value | Pri | Depends | Complexity | Acceptance | Status |
|---|---|---|---|---|---|---|---|---|
| A-01 | Analytics | ML and GD event names on the allowlist in `app/api/events/route.ts` | A miss during a local pilot is visible | P0 | None | S | `resid_answer` and GD names return 204; unknown returns 400 | **Done** — `ALLOWED_EVENT_NAMES`; `lib/events.test.ts` covers full allowlist |
| F-01 | Frontend | Unit endings link to the next unit | Someone who finishes is not told to stop | P0 | None | S | Copy names the next route | **Done** |
| P-01 | Product | Pilot ask script | The cohort has a script | P0 | None | S | `docs/pilot/PILOT_ASK.md` | **Done** |
| P-02 | Product | Score G1–G3 from pasted replies | Batch review is repeatable | P0 | P-01 | M | `docs/pilot/PILOT_SCORING.md` | **Done** |
| T-00 | Testing | Event allowlist regression | Allowlist cannot drift from tests | P0 | A-01 | S | Every `ALLOWED_EVENT_NAMES` entry returns 204 | **Done** |
| T-01 | Testing | Answer locks green for all unit `lib` suites | A copy change cannot drift the math | P0 | A-01 | S | `npm test` passes | **Done** (67 tests) |
| T-03 | Testing | GitHub Action on `main` | Regressions are caught before deploy | P1 | T-01 | S | `ci.yml` runs test, lint, build | **Done** |

Production still does not persist `data/events.jsonl` on Vercel. P-01 script is ready to send; **the pilot has not been run or validated in this repo.**

## Milestone 2 — one path

F-02 partially shipped via forward links. D-01 (retention off the visible run) is in the tree.

| Id | Area | Description | User value | Pri | Depends | Complexity | Acceptance | Status |
|---|---|---|---|---|---|---|---|---|
| C-01 | Curriculum | Order: line → GD lab → bias → two → residuals → rate → baseline → leak | Documented order matches links | P1 | M1 | S | Track doc + journeys agree | **Done** |
| F-02 | Frontend | One path from home without removing deep links | One way through | P1 | F-01, C-01 | M | Fresh browser walks all eight via endings | **Done** — home recommended path; every unit result links forward |
| D-01 | Design | Seven-day retention station not navigable | No false promise of a week-later bowl | P1 | None | S | New user never lands on retention UI | **Done** — `retention` stage → `results`; `retention_run` not emitted |

F-02 is a navigation change. It is not a rewrite of the labs.

## Milestone 3 — learning rate (shipped)

| Id | Area | Description | User value | Pri | Depends | Complexity | Acceptance | Status |
|---|---|---|---|---|---|---|---|---|
| C-02 | Curriculum | Numeric bowls for learning rate on the line | Transfer unit specified | P1 | Five pilot notes | M | Track doc matches tests | **Done** — `TRADITIONAL_ML_TRACK.md`, `lib/rate.ts` |
| F-03 | Frontend | Unit at `/classical/rate` | Bowl lesson on regression loss | P1 | C-02 | M | Unseen case, line experiments | **Done** |
| T-02 | Testing | Lock rate answers | Key cannot drift | P1 | F-03 | S | `lib/rate.test.ts` in `npm test` | **Done** |

**Next lesson to build:** none on the regression track. It ends at the closed form. The next product step is the cohort. Classification opens after G4, not as compensation.

## Milestone 4 — baseline, then the cohort gate

| Id | Area | Description | User value | Pri | Depends | Complexity | Acceptance | Done when |
|---|---|---|---|---|---|---|---|---|
| C-03 | Curriculum | Mean baseline versus the line, on a holdout | "I fitted something" stops counting as success | P1 | M3 reviewed | M | Mean loss in test; worse line rejected | **Done** — `lib/baseline.ts`, `/classical/baseline` |
| C-04 | Curriculum | One leak column that copies y | Training loss 0 is not shippable when the feature is the label | P1 | C-03 | M | Cheat loss 0; honest loss locked; serve-time rule | **Done** — `lib/leak.ts`, `/classical/leak` |
| C-07 | Curriculum | Feature scale on two columns | A safe rate for a small column can throw a large one | P1 | C-04 | M | Partials −30 and −300; scaled step lowers the loss | **Done** — `lib/scale.ts`, `/classical/scale` |
| C-08 | Curriculum | Closed form as a check on one step | The normal equations are the least-squares point | P1 | C-07 | M | w = 9/7; one step is 1.6; unseen w = 13/5 | **Done** — `lib/closed.ts`, `/classical/closed` |
| A-02 | Analytics | Local `/review` summarizes ML sittings | A miss index is visible without reading JSONL | P2 | T-00 | M | `lib/review-log.ts` groups `*_answer` | **Done** |
| P-02 | Product | Run G1–G5 | We learn whether to continue | P0 | M1 | M | Twenty invites, results filed | **Ready** — `docs/pilot/PILOT_001_LAUNCH_CHECKLIST.md`; cohort not run |
| B-01 | Backend | Durable event store | Only if paste-back fails | P2 | P-02 | L | Events readable next day | Not started |

## Explicitly later

| Id | Area | Why it waits |
|---|---|---|
| B-02 | Accounts and storage that survives a week | G5 cannot be measured by asking, or learners demand to resume on a second device |
| P-03 | A price on one track | G1–G5 passed, and the answer key is no longer in the client for any item we call an assessment |
| C-06 | Classification track | G4 passed on regression |
| F-04 | Flutter | A cohort is using the site on a phone and hitting a limit the site cannot fix. Shared math, no second formula |
| C-05 | Any other module in `classicalModules` | Opening one is a new product decision, taken in writing, after C-04 |

## Pilot ask (P-01)

See **`docs/pilot/PILOT_ASK.md`**. Short version: send the regression unit URL, ask for the pasted result sentence, and ask whether the miss idea named their actual mistake.

## Definition of done, for any unit

Tests lock the answers. Lint is clean on the files touched. A fresh session can miss the designed misconception and read an idea that uses their numbers. A 390px viewport does not scroll sideways. The map lists the unit. The previous unit's ending links to it. Deployed on `atlas.brohammad.tech`. Not committed unless that was asked.

## Recommendation

Run Pilot 001 (`docs/pilot/PILOT_001_LAUNCH_CHECKLIST.md`) before any new unit. Fix a station only when the same distractor wins twice. Do not open classification to compensate for a failed gate.

## Curriculum audit import (reference)

Independent audit of three pilot JSON lessons (M01-L002, M02-L006, M06-L008) is imported under `docs/audit/traditional_ml_curriculum_2026-11-14/`. It does not change shipped sittings. Lab source-of-truth for `/lab`: `docs/audit/gradient_descent_lab.SOURCE_OF_TRUTH.md` (AT-027 / AUD-052). Patches are **not applied** until `traditional_ml/` exists in-repo.
