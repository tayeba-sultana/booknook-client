# BookNook

[Visit BookNook](https://booknook-client-nine-lilac.vercel.app) ? [Server repository](https://github.com/tayeba-sultana/booknook-server) ? [Live backend](https://booknook-server-3vqy.onrender.com/)

BookNook is a community library where readers share books and borrow copies for seven days.

## Features

- Switch between cream and dark green themes from either navbar. The browser remembers your choice in localStorage.
- Browse responsive book cards with subtle CSS animations that respect reduced motion.
- Browse the six newest additions on the homepage.
- Search by title or author and filter the catalog by eight categories.
- Sign in with email and password or Google and return to the requested private page.
- Upload book covers through an authenticated server route.
- Edit your listings, adjust copy counts and confirm deletions in My Books.
- Check availability and owner details before borrowing a copy.
- Track return dates and return books from My Borrows.

## Technologies

Next.js App Router, TypeScript, React, Tailwind CSS, DaisyUI, Better Auth, MongoDB, JWT, ImgBB, React Toastify, React Icons and Swiper. A separate Express API manages books and loans.

## Local setup

1. Install Node.js 24 and npm. Use MongoDB Atlas or a replica set that supports transactions.
2. Run `npm ci` in the client directory. Create an untracked `.env.local` using the table below.
3. In the sibling `booknook-server` directory, run `npm ci`. Configure its `.env` with `MONGODB_URI`, `DB_NAME`, the same `BETTER_AUTH_URL` and `JWT_AUDIENCE`. Run `npm start` on the default port 5000.
4. Register `http://localhost:3000/api/auth/callback/google` as a Google OAuth redirect URI. For production, register the corresponding HTTPS callback.
5. Run `npm run dev` in the client directory and open [BookNook locally](http://localhost:3000).

| Client variable | Purpose |
| --- | --- |
| NEXT_PUBLIC_API_URL | Express API origin |
| MONGODB_URI | MongoDB connection string for Better Auth |
| DB_NAME | Authentication database name |
| BETTER_AUTH_URL | Client origin |
| BETTER_AUTH_SECRET | Stable random secret for Better Auth |
| GOOGLE_CLIENT_ID | Google web OAuth client ID |
| GOOGLE_CLIENT_SECRET | Matching OAuth secret |
| IMGBB_API_KEY | Server-only key for new and replacement covers |

Get a key from [ImgBB](https://api.imgbb.com/), add it as `IMGBB_API_KEY` in `.env.local` and restart the dev server. In Vercel, add the same variable under Project Settings → Environment Variables for the target environments and redeploy. Never prefix this key with `NEXT_PUBLIC_`. Covers must be JPEG, PNG or WebP files up to 4 MB.

## Checks

Run `npx tsc --noEmit`, `npm run lint` and `npm run build` in sequence. Use `npm start` in the client directory to serve the production build.
