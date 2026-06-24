# Arshit Mittal — Full Stack Portfolio

A complete portfolio website with a Node.js + Express backend, contact form (email), and a password-protected admin panel to edit all content live.

---

## Project Structure

```
portfolio/
├── backend/
│   ├── server.js          ← Express API server
│   ├── data.json          ← All portfolio content (editable via admin)
│   ├── package.json
│   ├── .env.example       ← Copy this to .env and fill in values
│   ├── .gitignore
│   └── Procfile           ← For Railway / Render deployment
│
└── frontend/
    ├── vercel.json        ← Vercel deployment config
    └── public/
        ├── index.html     ← Main portfolio site
        ├── admin.html     ← Admin panel
        └── config.js      ← Backend URL config (edit before deploying)
```

---

## Local Development (Quick Start)

### Step 1 — Set up the backend

```bash
cd backend
cp .env.example .env
# Now open .env and fill in your values (see below)
npm install
npm run dev
```

Server runs at: `http://localhost:5000`

### Step 2 — Run the frontend

Just open `frontend/public/index.html` in your browser, OR use VS Code Live Server.

> The `config.js` file already points to `http://localhost:5000` by default.

---

## Environment Variables (.env)

Open `backend/.env` and fill in:

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `ADMIN_USERNAME` | Your admin login username |
| `ADMIN_PASSWORD` | Your admin login password |
| `JWT_SECRET` | Long random string (keep it secret!) |
| `EMAIL_USER` | Your Gmail address |
| `EMAIL_PASS` | Gmail **App Password** (NOT your real password — see below) |
| `EMAIL_TO` | Where contact form emails are delivered |
| `FRONTEND_URL` | Your Vercel URL (for CORS — set after deploying frontend) |

### Getting a Gmail App Password

1. Go to your Google Account → Security
2. Enable **2-Step Verification** (required)
3. Search for **App Passwords** → Generate one for "Mail"
4. Copy the 16-character password into `EMAIL_PASS`

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/portfolio` | Public | Get all portfolio data |
| POST | `/api/contact` | Public | Send contact form email |
| POST | `/api/admin/login` | Public | Login, get JWT token |
| PATCH | `/api/admin/portfolio/:section` | JWT | Update a content section |
| PUT | `/api/admin/portfolio` | JWT | Replace all content |
| GET | `/api/health` | Public | Server health check |

**Sections:** `hero`, `stats`, `skills`, `experience`, `projects`, `achievements`

---

## Deploying to Production

### Backend → Railway (recommended, free tier)

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repo → choose the `backend` folder as root
3. Add environment variables (same as your `.env`)
4. Copy your Railway URL (e.g. `https://your-app.up.railway.app`)

### Backend → Render (alternative)

1. Go to [render.com](https://render.com) → New Web Service
2. Connect your repo → set Root Directory to `backend`
3. Build Command: `npm install`
4. Start Command: `node server.js`
5. Add your environment variables
6. Copy your Render URL

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
2. Set Root Directory to `frontend`
3. Deploy

**After deploying the backend**, update `frontend/public/config.js`:

```js
// Change this line:
window.BACKEND_URL = "http://localhost:5000";

// To your Railway or Render URL:
window.BACKEND_URL = "https://your-app.up.railway.app";
```

Then also update `FRONTEND_URL` in your backend `.env` to your Vercel URL.

---

## Admin Panel

Visit `/admin.html` on your deployed site (or `frontend/public/admin.html` locally).

- Login with your `ADMIN_USERNAME` and `ADMIN_PASSWORD`
- Edit Hero, Stats, Skills, Experience, Projects, or Achievements
- Click **Save** — changes appear on the live site immediately

---

## Pushing to GitHub

```bash
# From the portfolio/ root folder
git init
git add .
git commit -m "Initial commit — full stack portfolio"
git remote add origin https://github.com/arshit17/portfolio.git
git branch -M main
git push -u origin main
```

> Make sure `.env` is in `.gitignore` (it already is) — never commit your secrets.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JS |
| Backend | Node.js, Express.js |
| Auth | JWT (jsonwebtoken) |
| Email | Nodemailer (Gmail) |
| Data | JSON file (no database needed) |
| Frontend Host | Vercel |
| Backend Host | Railway / Render |
