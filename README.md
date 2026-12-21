# FinSevak

**[Open FinSevak on Render](https://finsevak.onrender.com)**

FinSevak is a personal finance companion for budgeting, learning and exploring financial schemes. The project contains a React frontend and an Express, MongoDB and Gemini powered backend.

## Features

- Financial advisor with monthly income, expenses, savings goal, current savings, debt payments, goal timeline and work situation.
- Calculators for FD, RD, loan EMI, SIP, simple and compound interest, monthly budgeting and currency conversion.
- Government scheme directory with search, category and government filters, indicative discovery filters and links to official scheme websites.
- Financial learning roadmap, quizzes and progress tracking.
- Registration, login and guest access.
- Responsive FinSevak visual design and logo.

## Requirements

- Node.js 18 or newer.
- A MongoDB connection string for account and saved progress features.
- A Gemini API key for financial advisor responses and AI learning explanations.

## Configure the backend

Create `backend/.env` (or update your existing local file):

```env
PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
GEMINI_API_KEY=<your-gemini-api-key>
```

Keep `.env` private and never commit credentials. On Vercel, add `MONGO_URI` and `GEMINI_API_KEY` as server-side project Environment Variables; do not prefix secrets with `REACT_APP_`, since Create React App embeds `REACT_APP_*` values in public browser code. The frontend expects the backend at `http://localhost:3000` by default. If you use another backend URL, set the non-secret `REACT_APP_API_URL` in `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000
```

Restart the frontend after changing its environment file.

## Run locally

Install dependencies once in each folder:

```bash
cd backend
npm install
cd ../frontend
npm install
```

Run the backend in one terminal:

```bash
cd backend
npm start
```

Run the frontend in another terminal:

```bash
cd frontend
npm start
```

Open the frontend URL shown in the CRA terminal. With the backend on port 3000, CRA will normally offer port 3001 for the frontend; accept that prompt. The API continues to use port 3000.

## Data and service notes

- Government schemes are provided by a local structured dataset. Descriptions include official source links and a verification date. Scheme rules can change; users should confirm eligibility and application details with the relevant authority.
- Currency rates come from Frankfurter’s public reference-rate API through the backend at `/api/exchange-rates`. Rates are cached for one hour. Reference rates may differ from bank or payment-provider rates and fees.
- MongoDB is required for registration, login and signed-in progress persistence. A MongoDB DNS or network connection error can leave those features unavailable while the Express server itself is running.
- Gemini is required for AI-generated advisor guidance and learning explanations. The other calculators and the local scheme directory do not require Gemini.

## Checks

From `frontend/`:

```bash
npm test -- --watchAll=false
npm run build
```

The backend package currently has no automated test suite configured.

## Main folders

```text
backend/
  routes/       Express API routes
  models/       Mongoose models
  middleware/   Authentication middleware
  server.js     API server entry point
frontend/
  public/       Static assets, including the FinSevak logo
  src/components/ React pages and reusable UI
  src/data/     Local learning and government scheme data
```
