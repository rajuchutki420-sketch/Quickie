# ⚡ Quickie — Backend

Node.js + Express + Supabase API for Quickie.

## API Endpoints

| Method | Path              | Auth           | Description                       |
|--------|-------------------|----------------|-----------------------------------|
| GET    | `/`               | None           | Health check                      |
| POST   | `/api/emails`     | None           | Save email signup                 |
| GET    | `/api/emails`     | `x-admin-key`  | List all signups (admin only)     |
| GET    | `/api/inventory`  | None           | List in-stock products            |
| POST   | `/api/cart/save`  | None           | Save a cart session               |

## Setup

### 1. Supabase

Create a free project at [supabase.com](https://supabase.com), then run this in the SQL editor:

```sql
CREATE TABLE emails (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  points integer default 50,
  created_at timestamp default now()
);

CREATE TABLE inventory (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  price numeric not null,
  in_stock boolean default true
);

CREATE TABLE cart_sessions (
  id uuid primary key default gen_random_uuid(),
  email text,
  items jsonb,
  total numeric,
  created_at timestamp default now()
);

-- Seed products
INSERT INTO inventory (name, category, price) VALUES
('White Bread', 'Bakery', 2.99),
('Wheat Bread', 'Bakery', 3.49),
('Butter', 'Dairy', 2.49),
('Whole Milk', 'Dairy', 1.99),
('Eggs (6 pack)', 'Dairy', 2.99),
('Cheddar Cheese', 'Dairy', 3.99),
('Water (1L)', 'Drinks', 0.99),
('Orange Juice', 'Drinks', 2.49),
('Chips', 'Snacks', 1.99),
('Cookies', 'Snacks', 2.49),
('Coffee', 'Essentials', 4.99),
('Sugar (1lb)', 'Essentials', 1.49),
('Salt', 'Essentials', 0.99),
('Tea Bags (10)', 'Essentials', 2.99);
```

### 2. Local development

```bash
cd quickie-backend
npm install
cp .env.example .env   # fill in Supabase credentials
npm run dev            # http://localhost:5001
```

## Environment Variables

| Variable        | Description                                     |
|-----------------|-------------------------------------------------|
| `PORT`          | Server port (default: `5001` — avoid 5000 on macOS) |
| `SUPABASE_URL`  | From Supabase → Settings → API → Project URL   |
| `SUPABASE_KEY`  | From Supabase → Settings → API → anon/public key |
| `ADMIN_KEY`     | Secret for the admin endpoint (match frontend `VITE_ADMIN_KEY`) |

## Deploy to Railway

1. Push backend to a GitHub repo
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add environment variables in Railway dashboard
4. Railway auto-deploys on every push

Your API URL will be something like `https://quickie-backend.up.railway.app`.
Update `VITE_API_URL` in the frontend Vercel deployment to point to it.

## Tech Stack

- **Node.js** + **Express 4**
- **Supabase** (Postgres-as-a-service)
- **dotenv**, **cors**
- **nodemon** for dev hot-reload
