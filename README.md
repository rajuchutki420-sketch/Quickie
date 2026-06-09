# ⚡ Quickie — Frontend

React + Vite + Tailwind CSS frontend for Quickie, a hyperlocal grocery delivery service for Boston apartment residents.

## Routes

| Path        | Page        | Description                                 |
|-------------|-------------|---------------------------------------------|
| `/`         | Landing     | Hero, value props, CTA                      |
| `/signup`   | Signup      | Email capture → 50 bonus points             |
| `/store`    | Store       | Browse inventory, add to cart, save cart    |
| `/thankyou` | Thank You   | Confirmation + points reminder              |
| `/admin`    | Admin       | Password-protected signup dashboard         |

## Setup

```bash
cd quickie-frontend
npm install
cp .env.example .env   # fill in values
npm run dev            # http://localhost:5173
```

## Environment Variables

> Note: This project uses Vite, so env vars use `VITE_` prefix (not `REACT_APP_`).

| Variable           | Description                                           | Default                    |
|--------------------|-------------------------------------------------------|----------------------------|
| `VITE_API_URL`     | Backend base URL                                      | `http://localhost:5001`    |
| `VITE_ADMIN_KEY`   | Admin password (must match backend `ADMIN_KEY`)       | `quickie_admin_secret`     |

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Set environment variables in the Vercel dashboard under **Settings → Environment Variables**:
- `VITE_API_URL` → your Railway backend URL (e.g. `https://quickie-api.up.railway.app`)
- `VITE_ADMIN_KEY` → your admin secret

> ⚠️ `VITE_ADMIN_KEY` is baked into the client bundle at build time. Keep it a long random string but don't put anything truly sensitive here.

## Tech Stack

- **React 18** + React Router v6
- **Vite 5** — fast dev server + build
- **Tailwind CSS 3** — utility-first styling
- **Axios** — API calls
