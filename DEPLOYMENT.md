# Mele Trattoria Public Deployment

Recommended split:

1. Frontend: Vercel, Netlify, or Cloudflare Pages
2. Backend API: Render, Railway, Fly.io, or a VPS
3. Database: MongoDB Atlas

## Frontend

Upload only the public frontend files to the frontend platform:

- the generated `dist/` folder

Do not publish `server.js`, `data/`, `.env`, or backend logs as frontend static files.

Build the frontend export with:

```bash
npm run build:frontend
```

When the backend has a public URL, build with:

```bash
FRONTEND_API_BASE_URL=https://your-backend-domain.com npm run build:frontend
```

On Windows PowerShell:

```powershell
$env:FRONTEND_API_BASE_URL="https://your-backend-domain.com"; npm run build:frontend
```

The frontend can also call a separate backend by setting this in `index.html`:

```html
window.MELE_CONFIG = {
  API_BASE_URL: "https://your-backend-domain.com"
};
```

Locally, keep `API_BASE_URL` blank so the browser calls `/api` on `localhost:5173`.

## Backend

Deploy the same repo as a Node web service with:

```bash
npm install
npm start
```

Set these environment variables on the backend platform:

```bash
PORT=10000
HOST=0.0.0.0
ALLOWED_ORIGINS=https://your-frontend-domain.com,https://www.your-domain.com
PUBLIC_SITE_URL=https://your-frontend-domain.com
ADMIN_EMAIL=owner@meletrattoria.ca
ADMIN_PASSCODE=a-long-private-passcode
MONGODB_URI=mongodb+srv://...
MONGODB_DB_NAME=mele_trattoria
STRIPE_SECRET_KEY=sk_live_or_test_key
STRIPE_CURRENCY=cad
```

Do not put `STRIPE_SECRET_KEY`, `ADMIN_PASSCODE`, or `MONGODB_URI` in frontend code.

## Database

Use MongoDB Atlas for the hosted database. When `MONGODB_URI` is present, the backend stores all live website data there:

- Orders
- Reservations
- Customer accounts
- Loyalty points
- Menu edits
- Active seasonal menu
- Admin notifications

Without `MONGODB_URI`, the backend keeps using `data/restaurant-db.json` for local development.

## Stripe

Stripe Checkout is already wired, but card payment remains disabled until the restaurant provides merchant keys. Add `STRIPE_SECRET_KEY` to the backend only. If using Stripe Connect later, also set `STRIPE_CONNECTED_ACCOUNT_ID`.

## Launch Checklist

1. Change the admin email and passcode.
2. Create the MongoDB Atlas database and add `MONGODB_URI`.
3. Deploy the backend and copy its public URL.
4. Add that URL to the frontend `API_BASE_URL`.
5. Add the frontend domain to backend `ALLOWED_ORIGINS`.
6. Test order placement, reservation, admin login, order status, and sound alerts.
7. Add Stripe keys when the restaurant is ready to accept online card payments.

## Public Testing Flow

Use this first before buying a custom domain:

1. Create a MongoDB Atlas free cluster.
2. Deploy the backend to Render or Railway.
3. Add backend environment variables from `.env.example`.
4. Deploy the generated `dist/` folder to Netlify, Vercel, or Cloudflare Pages.
5. Put the frontend public URL into backend `ALLOWED_ORIGINS`.
6. Rebuild the frontend with the backend URL as `FRONTEND_API_BASE_URL`.
7. Place one test order and one test reservation from a phone.
8. Login to `/admin` from another device and verify the order sound, pickup code, order status sync, and reservation queue.
