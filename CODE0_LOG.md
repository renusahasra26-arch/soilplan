# Code0 Usage Log

This log records how I used the Code0 VS Code extension (CodeZero by Frigga Labs)
during development: what I asked, what it suggested, what I checked myself,
and what I decided.

---

## 1. Reviewing API error handling — 17 Dec 2026

**What I asked Code0:**
"Review cropController.js and errorHandler.js. Are there error cases I'm not handling?"

**What Code0 suggested:**
- Confirmed that validation errors, invalid IDs (CastError), duplicate names
  (error code 11000) and "not found" cases were handled.
- Suggested custom error classes, richer logging with request context, and
  separate handling for business errors.

**What I verified myself:**
- Tested each case in Thunder Client: duplicate crop → 409, nitrogen splits
  adding to 105% → 400, invalid ID → 400.
- Found a gap Code0 missed: sending malformed JSON returned 500 instead of 400,
  because the handler did not recognise the error thrown by `express.json()`.

**Final outcome / decisions:**
- Added a check for `err.type === 'entity.parse.failed'` that returns 400
  "Malformed JSON in request body". Retested: now returns 400.
- Accepted Code0's logging idea: errors are now logged with the request method and URL.
- Skipped custom error classes, since the app doesn't use any.

---

## 2. Edge-case review of the fertilizer calculation service — 18 Dec 2026

**What I asked Code0:**
"Review src/services/fertilizerService.js. What edge cases could break generatePlan?"

**What Code0 suggested:**
- Missing or null inputs (soil N/P/K, crop recommended dose, nitrogen splits)
- Risks around division
- Risks around sorting the nitrogen splits

**What I verified myself:**
- Calculated a 1-acre paddy plan by hand (soil N 200 = Low, P 15 = Medium,
  K 300 = High) and compared it with the program's output. Every value matched:
  Urea 70.8 kg, DAP 52.8 kg, MOP 18.9 kg, and the three urea splits
  (9.5 + 30.2 + 31.1) added up to the total.
- Checked the division: the code only divides by fixed values (nutrient %,
  bag size), never by user input, so there is no divide-by-zero risk.
- Checked the sorting: the code sorts a copy (`slice().sort()`), so the
  crop's stored data is never changed.

**Final outcome / decisions:**
- Kept the service as pure functions with no database access, so it is
  easy to test.
- Did not add input checks inside the service. Validation happens once,
  where data enters the system (the Mongoose schemas), instead of being
  repeated in every function.
- Known limitation: if DAP supplies more nitrogen than the crop needs,
  the plan slightly exceeds the recommended N.

---

## 3. Review of the React Plots page — 19 Dec 2026

**What I asked Code0:**
"Review client/src/pages/PlotsPage.jsx. Are there any React bugs or missing error/loading states?"

**What Code0 suggested:**
- Clear the error at the start of each fetch, because a stale error would stay on screen
- Remove the redundant `!form.areaAcres` check
- Disable the Delete button while a delete is in progress
- Auto-dismiss error messages after a few seconds

**What I verified myself:**
- Stopped the backend and refreshed: the page showed "Cannot reach the server".
- Entered area 0: the form showed an error and sent no request.

**Final outcome / decisions:**
- Accepted: added a `deletingId` state so the Delete button is disabled and shows
  "Deleting…" while the request runs.
- Rejected: auto-dismissing errors, because users could miss an important message.