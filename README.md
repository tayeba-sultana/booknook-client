<div align="center">

# BookNook

### Your Next Chapter Starts Here

[**Visit BookNook**](https://booknook-client-nine-lilac.vercel.app) · [Client repository](https://github.com/tayeba-sultana/booknook-client) · [Server repository](https://github.com/tayeba-sultana/booknook-server) · [Live backend](https://booknook-server-3vqy.onrender.com/)

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=flat-square&logo=tailwindcss)
![Express](https://img.shields.io/badge/Express-333333?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-00684A?style=flat-square&logo=mongodb&logoColor=white)

**Assignment B14-A8-Cat_Ron**

</div>

## Project overview

BookNook is a shared online library where readers can find books, check how many copies are available, and manage their loans. Members can also add books to the catalog and keep their listings up to date. BookNook tracks each checkout and return so readers can see which titles are ready to borrow.

## Key features

### Discover books

- Browse the **six most recently added books** on the homepage.
- Search by title or author and combine the search with a category filter.
- Explore **eight categories** — Fiction, Science, History, Kids, Islamic, Engineering, Programming, and Others.

### Borrow and return

- Borrow an available copy and use **My Borrows** to view active loans, check borrow and return dates, and return books.
- **Real-time availability** updates the copy count as each checkout or return succeeds. BookNook blocks checkouts when no copies remain.
- **Duplicate borrowing prevention** keeps each reader from borrowing the same book again until they return it.

### Manage your collection

- Add books to the catalog and upload cover images through **ImgBB**.
- Use **My Books** to update your listings or delete books once all copies are back.

### Account and reading preferences

- Sign in with **email and password** or **Google**. Protected routes require a signed-in session, and the API verifies JWTs for protected requests.
- Browse responsive layouts on phones, tablets, and desktops, with smooth carousel animations and card transitions.
- Switch between **light and dark modes**. The browser remembers your choice across visits.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS, daisyUI, Swiper |
| Backend | Node.js, Express, ImgBB for cover uploads |
| Database | MongoDB |
| Authentication | Better Auth, Google OAuth, JWT verification with `jose` |
| Deployment | Vercel (client), Render (server) |
