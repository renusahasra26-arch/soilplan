# 🌱 SoilPlan

**Turns a soil test into a fertilizer plan a farmer can actually follow.**

In India, farmers receive a Soil Health Card that shows their soil's nutrient levels and the
recommended dose of nitrogen (N), phosphorus (P) and potassium (K) in **kg per hectare**.
But farmers buy **bags of Urea, DAP and MOP**, not kilograms of nutrients, and the card does
not say **when** to apply them. Many farmers end up guessing, which wastes money and harms
the soil.

SoilPlan takes the soil test values and a chosen crop, and produces:
- a **Low / Medium / High rating** for each nutrient,
- the **number of bags** of each fertilizer to buy for the plot,
- a **growth-stage schedule** (when to apply what), with checkboxes to track progress.

> Built as a take-home assessment for the Frigga Cloud Software Developer Intern role.
> Recommendations are estimates. Farmers should confirm with their local agriculture officer.

---

## Features

- **Plots:** add, view and delete farm plots (name, village, area in acres).
- **Soil tests:** record N, P, K (kg/ha) and pH for each plot, with history.
- **Fertilizer plan generation:**
  - Rates each nutrient Low / Medium / High.
  - Adjusts the crop's recommended dose (+30% for Low soil, −30% for High soil).
  - Converts nutrients into fertilizer: DAP for phosphorus first, then Urea for the
    remaining nitrogen (after subtracting the nitrogen DAP already supplies), and MOP for potassium.
  - Shows kilograms and number of bags for the plot's actual area.
- **Application schedule:** DAP and MOP at sowing; nitrogen split across growth stages
  as defined for each crop. Steps can be ticked off and the progress is saved.
- **Crop management:** add or delete crops with their recommended dose and nitrogen splits.
  The form checks live that the splits add up to 100%.
- **Validation and error handling** on both frontend and backend, with clear messages.
- **Data safety:** deleting a plot also removes its soil tests and plans. Plans are stored
  as snapshots, so editing a crop later does not change plans already given.

---

## Technologies used

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas with Mongoose |
| Dev tools | VS Code, Code0 (CodeZero) AI extension, Thunder Client, nodemon, Git/GitHub |

---

## Application architecture

```
soilplan/
├── client/                 React frontend (Vite)
│   └── src/
│       ├── api/client.js   Axios instance + error message helper
│       ├── pages/          PlotsPage, PlotDetailPage, PlanPage, CropsPage
│       └── App.jsx         Layout and routes
├── server/                 Express backend
│   ├── server.js           Entry point: connects to DB, then starts the server
│   ├── scripts/demoPlan.js Runs the calculation once, for manual checking
│   └── src/
│       ├── app.js          Express app, middleware and routes
│       ├── config/db.js    MongoDB connection
│       ├── models/         Crop, Plot, SoilTest, Plan (Mongoose schemas + validation)
│       ├── controllers/    Request handling for each resource
│       ├── routes/         URL → controller mapping
│       ├── services/       fertilizerService.js: the calculation (pure functions)
│       └── middleware/     Central error handler
├── docs/                   DEVLOG.md and screenshots
└── CODE0_LOG.md            How Code0 was used during development
```

**Request flow:** React page → Axios → Express route → controller → (fertilizer service) →
Mongoose model → MongoDB, and back.

**Key design decisions**
- The calculation lives in `fertilizerService.js` as **pure functions** with no database
  access, so it is easy to test and reason about.
- **Validation happens where data enters the system** (Mongoose schemas, plus checks in the
  React forms for instant feedback), so the service code stays simple.
- **One central error handler** turns errors into consistent JSON responses
  (400 / 404 / 409 / 500).
- `app.js` is separate from `server.js` so the app can be tested without starting a server.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Server and database status |
| GET, POST | `/api/crops` | List / create crops |
| GET, PUT, DELETE | `/api/crops/:id` | View / update / delete a crop |
| GET, POST | `/api/plots` | List / create plots |
| GET, PUT, DELETE | `/api/plots/:id` | View / update / delete a plot (cascades) |
| GET, POST | `/api/plots/:plotId/soil-tests` | List / add soil tests for a plot |
| DELETE | `/api/soil-tests/:id` | Delete a soil test (and its plans) |
| GET, POST | `/api/plans` | List plans (`?plotId=`) / generate a plan from `{ soilTestId, cropId }` |
| GET, DELETE | `/api/plans/:id` | View / delete a plan |
| PATCH | `/api/plans/:id/schedule/:stepIndex` | Mark a schedule step done `{ "done": true }` |

---

## Setup and installation

**Prerequisites:** Node.js (LTS), Git, and a MongoDB database (a free MongoDB Atlas cluster
or a local MongoDB install).

```bash
git clone https://github.com/renusahasra26-arch/soilplan.git
cd soilplan

# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

**Configure the backend:** copy `server/.env.example` to `server/.env` and fill in your values:

```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/soilplan?retryWrites=true&w=majority
PORT=5000
```

For a local MongoDB, use `MONGO_URI=mongodb://127.0.0.1:27017/soilplan`.
If you use Atlas, add your IP address under **Network Access**.

---

## Running the application

Open two terminals:

```bash
# Terminal 1: backend (http://localhost:5000)
cd server
npm run dev
```

```bash
# Terminal 2: frontend (http://localhost:5173)
cd client
npm run dev
```

Open **http://localhost:5173**.

**Suggested first run:**
1. Go to **Crops** and add a crop, e.g. Paddy: N 80, P 60, K 40, with nitrogen splits
   Basal (day 0) 33%, Active tillering (day 25) 33%, Panicle initiation (day 50) 34%.
2. Go to **Plots** and add a plot, e.g. North field, 1 acre.
3. Open the plot and add a soil test, e.g. N 200, P 15, K 300.
4. Choose the soil test and crop, then click **Generate plan**.

Expected result for this example: **Urea 70.8 kg, DAP 52.8 kg, MOP 18.9 kg**.

To check the calculation without the UI: `cd server` then `node scripts/demoPlan.js`.

---

## Screenshots

**Plots list**
![Plots list](docs/screenshots/01-plots.png)

**Plot page: soil test history and plan generation**
![Plot detail](docs/screenshots/02-plot-detail.png)

**Generated plan: soil ratings, fertilizer bags and application schedule**
![Plan](docs/screenshots/03-plan.png)

---

## Testing

**Calculation verified by hand.** For a 1-acre paddy plot (soil N 200 = Low, P 15 = Medium,
K 300 = High; crop dose 80:60:40):

| Item | Hand calculation | App |
|---|---|---|
| Adjusted dose (N/P/K per ha) | 104 / 60 / 28 | ✅ match |
| Urea | 70.8 kg | ✅ match |
| DAP | 52.8 kg | ✅ match |
| MOP | 18.9 kg | ✅ match |
| Urea splits | 9.5 + 30.2 + 31.1 = 70.8 | ✅ match |

**API tested with Thunder Client**, including error cases:

| Test | Expected |
|---|---|
| Full flow: plot → soil test → plan → mark step done | 201 / 200, correct values |
| Duplicate crop name | 409 |
| Nitrogen splits adding to 105% | 400 |
| Invalid MongoDB ID | 400 |
| Malformed JSON body | 400 (bug found and fixed: previously 500) |
| Plot area 0 | 400 |
| pH 15 | 400 |
| Plan request without cropId | 400 |
| Invalid schedule step | 400 |

**Frontend tested in the browser:** form validation messages, empty and loading states,
"Cannot reach the server" message when the backend is stopped, and schedule ticks persisting
after a page refresh.

A day-by-day record is in [`docs/DEVLOG.md`](docs/DEVLOG.md).

---

## AI development experience (Code0)

I used the **Code0 (CodeZero) VS Code extension** as a reviewer during development. I asked
it to check my code for missing error cases and edge cases, then **tested every suggestion
myself** before deciding whether to accept it. In each case some suggestions were useful,
some did not apply, and in one case I found a bug Code0 had missed. The full log, with what
I asked, what it suggested, what I verified and what I decided, is in
[`CODE0_LOG.md`](CODE0_LOG.md).

### Specific tasks where I used Code0

1. **Reviewing API error handling** (`cropController.js`, `errorHandler.js`).
   Code0 confirmed the main Mongoose errors were handled and suggested better logging.
   While testing its suggestions, I found a case it missed: malformed JSON returned 500.
   I fixed it to return 400, and added request context to error logs as Code0 suggested.

2. **Edge-case review of the fertilizer calculation** (`fertilizerService.js`).
   Code0 listed risks around missing inputs, division and sorting. I verified the
   calculation by hand (every value matched), confirmed the code only divides by fixed
   values, and that sorting uses a copy. I decided to keep validation in the Mongoose
   schemas rather than repeat it in the service, and documented one known limitation.

3. **Reviewing the React Plots page** (`PlotsPage.jsx`).
   Code0 suggested disabling the Delete button during deletion, which I accepted. It also
   suggested auto-dismissing error messages, which I rejected so users don't miss errors.

---

## Known limitations

- **Soil rating ranges vary by state and lab.** The app uses the TNAU soil rating chart
  (N: <240 Low, 240–480 Medium, >480 High; P: <11 / 11–22 / >22; K: <110 / 110–280 / >280 kg/ha).
- **Crop doses are general recommendations** entered by the user (the example paddy dose is
  from an Andhra Pradesh crop guide). The app does not use ICAR's crop-response (STCR) formulas.
- **Only N, P and K** with Urea, DAP and MOP. No micronutrients or other fertilizers.
- If DAP supplies more nitrogen than the crop needs, the plan slightly exceeds the
  recommended nitrogen (an SSP-type fertilizer would be needed to avoid this).
- **No login.** It is a single-user demo.
- Crops can be added and deleted in the UI. Editing a crop is available through the API
  (`PUT /api/crops/:id`) only.
- **No automated test suite yet.** Testing was done manually (hand calculation, Thunder
  Client and the browser). Unit tests for `fertilizerService.js` would be the next step.
- MongoDB Atlas network access was opened to all IPs for development. In production it
  would be restricted to the server's IP.

## Sources

- Soil rating ranges: TNAU Agritech Portal, soil rating chart
- ±30% dose adjustment: Soil Health Card scheme operational guidelines
- Example paddy dose (AP, kharif 80:60:40, N in three equal splits): Andhra Pradesh crop
  production guide

---

**Author:** K. Renu Sahasra