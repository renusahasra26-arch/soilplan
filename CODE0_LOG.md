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

### Next (Day 2)
Plot and SoilTest models, the fertilizer calculation service,
the Plan API, then the React screens.