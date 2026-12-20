# SoilPlan — Development Log

## Day 1 — 17 Dec 2026: Setup + Crop API

### Problem
Soil Health Cards tell farmers how much nutrient their soil needs (kg/ha),
but not how many bags of fertilizer to buy, when to apply them, or how to
track this across plots. SoilPlan turns a soil test into a followable plan.

### What was built
- Public GitHub repo with Node .gitignore and MIT license
- Express 5 backend connected to MongoDB Atlas (free M0, Mumbai region)
- Layered structure: routes → controllers → services → models
- `GET /api/health` — reports server and database status
- Crop catalogue API (full CRUD) at `/api/crops`
- Central error-handling middleware

### Design decisions
- **Secrets in `.env`** (git-ignored) so credentials never reach GitHub.
- **`app.js` separate from `server.js`** so tests can import the app
  without starting a real server.
- **Connect to DB before listening** — the server never runs without a database.
- **Custom validator**: a crop's nitrogen splits must total exactly 100%.
- **Update uses `findById` + `save()`** so every validator runs again.
- **Express 5** passes async errors to the error handler automatically,
  so controllers don't need try/catch.

### Error handling
| Case | Status |
|---|---|
| Malformed JSON body | 400 |
| Validation failure (missing field, negative dose, splits ≠ 100%) | 400 |
| Invalid MongoDB ID | 400 |
| Crop not found | 404 |
| Unknown route | 404 |
| Duplicate crop name | 409 |
| Unexpected error | 500 (logged with method + URL, safe message to user) |

### Tests run (Thunder Client)
| Test | Expected | Result |
|---|---|---|
| Create Paddy | 201 | ✅ |
| Create Paddy again | 409 | ✅ |
| Splits totalling 105% | 400 | ✅ |
| GET /api/crops/abc | 400 | ✅ |
| GET /api/crops | 200 | ✅ |
| Malformed JSON | 400 | ✅ (bug found and fixed) |

### Bug found and fixed
Malformed JSON originally returned **500**. `express.json()` throws an
error with `type: 'entity.parse.failed'`, which the handler didn't
recognise. Added an explicit check that returns **400**.

### Issues hit during setup
- Atlas password with `#` broke the connection URL → switched to an
  alphanumeric password.
- IP not on the Atlas access list → added `0.0.0.0/0` for development
  (would be restricted to the server's IP in production).

---

## Day 2 — 18 Dec 2026: Fertilizer calculation + Plot, SoilTest & Plan APIs

### Fertilizer calculation service
- Rates soil N, P, K as Low / Medium / High (TNAU soil rating chart).
- Adjusts the crop's recommended dose using the Soil Health Card rule:
  Low +30%, Medium as-is, High −30%.
- Converts nutrients into fertilizer quantities: DAP for phosphorus first,
  then Urea for the remaining nitrogen (after subtracting DAP's 18% N),
  and MOP for potassium.
- Builds a split schedule: all DAP and MOP at basal; nitrogen follows the
  crop's growth-stage splits, with DAP's nitrogen counted first.
- Written as pure functions (no database access), so it is easy to test.

### Verification
Hand-calculated a 1-acre paddy plan (soil N 200 Low, P 15 Medium, K 300 High)
and compared it with the program's output:

| Item | Hand calculation | Program |
|---|---|---|
| Dose per ha (N/P/K) | 104 / 60 / 28 | ✅ match |
| Urea | 70.8 kg | ✅ match |
| DAP | 52.8 kg | ✅ match |
| MOP | 18.9 kg | ✅ match |
| Urea splits | 9.5 + 30.2 + 31.1 = 70.8 | ✅ match |

### Plot, SoilTest & Plan APIs
- `/api/plots` — full CRUD. Deleting a plot also deletes its soil tests
  and plans, so no orphan data is left behind.
- `/api/plots/:plotId/soil-tests` — list and add soil tests for a plot.
- `/api/plans` — generate a plan from `{ soilTestId, cropId }`, list plans
  (optionally by plot), view, delete.
- `PATCH /api/plans/:id/schedule/:stepIndex` — mark a step done or not done.
- Plans are stored as a **snapshot** (crop name, area and results are copied),
  so editing a crop or plot later doesn't change plans already given.
- Controllers only accept known fields, so users can't set `_id` or timestamps.

### End-to-end test
Plot → soil test → plan through the API gave Urea 70.8 kg, DAP 52.8 kg,
MOP 18.9 kg (same as the hand calculation). Marking step 0 done saved correctly.

### Fixes
- Renamed `crop.js` → `Crop.js` to match the import. Windows ignores the
  difference, but Linux would crash.

### Sources
- Soil rating ranges: TNAU Agritech soil rating chart
- ±30% dose adjustment: Soil Health Card operational guidelines
- Paddy dose (AP, kharif 80:60:40, N in three equal splits): AP crop
  production guide. Crop doses are stored as editable data, not hard-coded.

### Known limitations
- Soil rating ranges vary by state and lab.
- If DAP supplies more nitrogen than the crop needs, the plan slightly
  exceeds the recommended N.
- No login — single-user demo.

---

## Day 3 — 19–20 Dec 2026: React frontend, documentation and submission

### What was built
- React app created with Vite, using React Router for pages and Axios for API calls.
- `src/api/client.js`: one Axios instance with a configurable API URL, plus a helper
  that turns any API error into a readable message.
- **Plots page:** list, add and delete plots, with form validation, loading, empty and
  error states.
- **Plot detail page:** soil test form and history, and plan generation (choose a soil
  test and a crop). Loads the plot, soil tests, plans and crops in parallel with `Promise.all`.
- **Plan page:** soil ratings shown as Low / Medium / High badges, fertilizer quantities
  in kg and bags, and the application schedule with checkboxes. After a tick, the page
  shows the server's saved response so the screen always matches the database.
- **Crops page:** list, add and delete crops, with a live check that the nitrogen
  splits add up to 100%.

### Design decisions
- **Validation in two places:** the React forms check input first for instant feedback,
  and the backend checks again because browser checks can be bypassed.
- Buttons are disabled while saving or deleting, to prevent double submissions.
- A footer reminds users that results are estimates to confirm with an agriculture officer.

### End-to-end test in the browser
Created a plot (1 acre) → added a soil test (N 200, P 15, K 300, pH 6.8) → generated a
Paddy plan. The plan page showed Urea 70.8 kg, DAP 52.8 kg and MOP 18.9 kg, matching the
hand calculation. Ticking the Basal step and refreshing the page kept it ticked.

### Code0
Used Code0 to review the Plots page (entry 3 in `CODE0_LOG.md`). Accepted the suggestion
to disable the Delete button during deletion. Rejected auto-dismissing error messages.

### Fixes and clean-up
- Confirmed the `Crop.js` file name matches its import (case matters on Linux).
- Fixed a `docs/screenshots` entry that had been created as a file instead of a folder.

### Documentation
- Wrote the README: problem, features, technologies, architecture, API endpoints,
  setup and run instructions, screenshots, testing, Code0 usage and known limitations.
- Added `server/.env.example` so others can configure the database without seeing
  real credentials.