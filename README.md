# Expense Tracker — MERN Stack

A full-stack personal finance tracker: sign up, log income and expenses,
and see your balance, monthly trends, and spending breakdown on a live
dashboard. Built with **MongoDB, Express, React, and Node** (MERN).

This app is a from-scratch rebuild matching the look and flow of the
provided demo recording: gradient login/signup screens, a collapsible
sidebar, a dashboard with gauge cards and a spending-by-category chart,
dedicated Income/Expenses pages with bar-chart trends and a transaction
list (inline edit/delete), and a profile page with password management.

---

## 1. Tech stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 18, Vite, React Router, Tailwind CSS, Recharts, lucide-react |
| Backend  | Node.js, Express |
| Database | MongoDB (Mongoose) |
| Auth     | JSON Web Tokens (JWT), bcrypt password hashing |

---

## 2. Project structure

```
expense-tracker/
├── backend/                 # Express API
│   ├── config/db.js         # MongoDB connection
│   ├── controllers/         # Route handlers (auth, transactions)
│   ├── middleware/          # JWT auth guard, error handler
│   ├── models/              # Mongoose schemas (User, Transaction)
│   ├── routes/               # /api/auth, /api/transactions
│   ├── utils/generateToken.js
│   ├── server.js            # App entry point
│   └── .env.example
│
└── frontend/                 # React app (Vite)
    ├── src/
    │   ├── api/axios.js      # Axios instance + JWT interceptor
    │   ├── assets/colors.jsx # Category icons & color tokens
    │   ├── components/       # Navbar, Sidebar, modals, cards, etc.
    │   ├── context/          # AuthContext, DataContext
    │   ├── pages/            # Login, Signup, Dashboard, Income, Expenses, Profile
    │   ├── utils/finance.js  # Stats/aggregation helpers
    │   ├── App.jsx
    │   └── main.jsx
    └── .env.example
```

---

## 3. Prerequisites

- **Node.js 18+** and npm (check with `node -v` and `npm -v`)
- **MongoDB** — either:
  - A free **MongoDB Atlas** cluster (no local install needed), or
  - **MongoDB Community Server** running locally on your machine

If you don't have MongoDB yet, the fastest option is a free Atlas
cluster:
1. Go to https://www.mongodb.com/cloud/atlas/register and create a free
   account.
2. Create a free (M0) cluster.
3. Under **Database Access**, create a database user with a password.
4. Under **Network Access**, add your current IP (or `0.0.0.0/0` for
   testing).
5. Click **Connect → Drivers** and copy the connection string — it
   looks like `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/`.

---

## 4. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and fill in:

```env
MONGO_URI=mongodb://127.0.0.1:27017/expense-tracker
# or your Atlas connection string, e.g.:
# MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/expense-tracker

PORT=5000
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> Generate a strong `JWT_SECRET` with:
> `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Start the API:

```bash
npm run dev      # uses nodemon, restarts on file changes
# or
npm start        # plain node, for production
```

You should see:

```
MongoDB connected: ...
Expense Tracker API running on http://localhost:5000
```

Quick health check: open http://localhost:5000/api/health — you should
get back `{"status":"ok", ...}`.

---

## 5. Frontend setup

Open a **second terminal** (leave the backend running):

```bash
cd frontend
npm install
cp .env.example .env
```

`frontend/.env` only needs one value, which already matches the backend
default:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the dev server:

```bash
npm run dev
```

Vite will print a local URL — open **http://localhost:5173** in your
browser.

---

## 6. Using the app

1. Go to `/signup` and create an account (name, email, password — 6+
   characters).
2. You'll land on the **Dashboard**. Click **Add Transaction** (or
   **Add Income** / **Add Expense** on those pages) to log your first
   entries.
3. The dashboard cards, gauges, "Spending by Category," and the
   Income/Expenses trend charts all update live from what you enter —
   there's no mock data, everything is read from MongoDB through the
   API.
4. Use the sidebar to switch between **Dashboard**, **Income**,
   **Expenses**, and **Profile**. The sidebar can be collapsed on
   desktop (arrow button) and opens as a drawer on mobile (bottom-right
   button).
5. On **Profile**, you can edit your name/email and change your
   password.
6. Hover any transaction row to reveal inline **edit** and **delete**
   actions.

---

## 7. API reference

All `/api/transactions/*` routes require an `Authorization: Bearer <token>` header.

| Method | Endpoint                     | Description                         |
|--------|-------------------------------|--------------------------------------|
| POST   | `/api/auth/register`          | Create an account                   |
| POST   | `/api/auth/login`              | Log in, returns `{ user, token }`   |
| GET    | `/api/auth/profile`            | Get the current user                |
| PUT    | `/api/auth/profile`            | Update name/email                   |
| PUT    | `/api/auth/change-password`    | Change password                     |
| GET    | `/api/transactions`             | List the user's transactions        |
| POST   | `/api/transactions`             | Create a transaction                |
| GET    | `/api/transactions/:id`        | Get one transaction                 |
| PUT    | `/api/transactions/:id`        | Update a transaction                |
| DELETE | `/api/transactions/:id`        | Delete a transaction                |

---

## 8. Building for production

```bash
cd frontend
npm run build      # outputs static files to frontend/dist
npm run preview    # serve the production build locally to test it
```

Deploy `frontend/dist` to any static host (Vercel, Netlify, etc.), and
deploy `backend/` to any Node host (Render, Railway, Fly.io, a VPS,
etc.) with the same environment variables from `backend/.env`. Update
`VITE_API_URL` in the frontend build to point at your deployed API URL,
and `CLIENT_URL` in the backend to your deployed frontend URL (for
CORS).

---

## 9. Troubleshooting

- **`MongoDB connection error: MONGO_URI is not defined`** — you
  haven't created `backend/.env` yet, or it's missing `MONGO_URI`.
- **Frontend shows network errors / can't log in** — make sure the
  backend is running on the port your frontend's `VITE_API_URL` points
  to, and that you restarted `npm run dev` after editing `.env` files
  (Vite only reads env vars at startup).
- **CORS errors in the browser console** — check that `CLIENT_URL` in
  `backend/.env` exactly matches the URL you're loading the frontend
  from (including port).
- **"Invalid email or password"** on a fresh signup — passwords must be
  at least 6 characters; double check there's no leading/trailing
  whitespace pasted into the email field.

---

Enjoy tracking your finances!
# Expense-Tracker

## 🚀 Live Demo
You can try out the live application here: [View Live Demo](https://expense-tracker-kaa4.vercel.app/login)

