# Campus Lost and Found

A modern full-stack web app for reuniting students with their lost belongings on campus — built with React + Vite, Material UI, Three.js, Framer Motion, and Lenis, backed by Supabase (Postgres + Auth + Storage + Realtime).

## Features

- **Interactive 3D hero** — a glowing wireframe sphere orbited by stylized campus essentials (backpack, keys, laptop, ID card) that reacts to your mouse, built with `@react-three/fiber` + `drei`.
- **Buttery scrolling** — Lenis inertial smooth scrolling across the landing page.
- **Physics-based animations** — Framer Motion staggered reveals, magnetic buttons, shared-layout card transitions, and springy modals.
- **Centralized shared database** — all users, items, and chat messages live in shared Supabase tables (no per-user isolation). Every post is saved with `authorId`/`authorName` and is instantly visible to every other user.
- **Real-time sync** — Postgres change subscriptions push new posts and chat messages to all open clients instantly; a localStorage `storage` event pings cross-tab refreshes as a fallback. A live **Database Status** indicator in the navbar shows total active records and pulses on incoming changes.
- **Auth** — Supabase email/password sign in / sign up with student ID, wrapped in a glassmorphic modal. Four demo accounts are one click away.
- **15-day retention** — every item stores `created_at` plus a server-generated `expires_at` (created_at + 15 days); expired items are filtered out on every fetch, and each card shows a live "Expires in N days" badge.
- **Reporting** — a 3-step drawer to report lost or found items with photo upload (stored in Supabase Storage) and live preview.
- **My Posts dashboard** — edit, resolve/claim, or delete your reports; see your chat inbox.
- **Smart Match engine** — keyword, category, and location similarity scoring pairs lost reports with found items across the entire shared database, showing a glowing "87% Smart Match" badge plus a dedicated Smart Matches tab.
- **Private in-app chat** — message the finder or owner through a real-time chat drawer tied to the item and participant IDs. No phone numbers or emails are ever exposed.

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL in your browser. The shared Supabase database ships with 9 realistic items posted by 4 demo students so you can immediately test cross-user visibility.

### Demo accounts

All demo accounts use the password `campus123` (one-click fill on the Sign In tab):

| Name        | Email               | Student ID |
| ----------- | ------------------- | ---------- |
| Alex Osei   | alex@campus.edu     | S11419     |
| Priya Nair  | priya@campus.edu    | S11032     |
| Jordan Patel| jordan@campus.edu   | S10234     |
| Maya Chen   | maya@campus.edu     | S10458     |

Log in as one user in a normal tab and another in a private/incognito tab to watch posts and chats sync live between them.

## Project structure

```
src/
├── components/     # Navbar, DbStatus, HeroScene (3D), ItemCard, drawers, modals
├── pages/          # HomePage (hero, feed, how-it-works), DashboardPage
├── context/        # AppContext (auth, items, realtime subscriptions, sync events)
├── services/       # supabaseClient.ts, supabaseData.ts (data layer)
├── utils/          # types.ts, smartMatch.ts, useLenis.ts
└── theme.ts        # MUI dark glassmorphism theme
supabase/
└── migrations/     # tables, RLS policies, storage bucket, realtime, expiry trigger
```

## Data architecture

- `profiles`, `items`, and `chat_messages` are global shared collections — items are never nested inside a user object. Rows carry `user_id` / `user_name` as authorship metadata only.
- Row-level security keeps writes owner-scoped (you can only edit/delete your own posts and messages) while reads are shared across all signed-in users.
- `expires_at` is generated server-side (`created_at + 15 days`) via trigger; clients filter on fetch, so nothing is ever destructively deleted automatically.
- Realtime is enabled on `items` and `chat_messages` through the `supabase_realtime` publication.
