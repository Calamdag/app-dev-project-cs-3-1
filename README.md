# Campus Lost & Found Portal

Campus Lost & Found Portal — a CS 3-1 application development project.

Students can report lost or found items around campus, browse listings, and submit claims to recover their belongings. Landlords/admins can oversee items and mark them as resolved.

## Tech stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend:** Laravel 13 PHP API, SQLite (dev), REST routes
- **Auth:** Laravel built-in token guard (`api_token`), stored in `localStorage`

## Folder structure

```
backend/        Laravel API (routes/api.php, app/Http/Controllers, app/Models, database/)
frontend/       Next.js app (app/, app/components, app/context, app/lib/)
```

## Features

- **Students:** Report lost items, report found items, browse listings, submit claims, view claim status
- **Admins:** View all items, mark items as resolved, view system statistics
- **Auth:** Register (student/admin), login, logout

## Getting started

### Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env   # .env already configured for SQLite
php artisan key:generate
php artisan migrate --seed
php artisan serve        # http://127.0.0.1:8000
```

Seed accounts:
- `admin@lostfound.test` / `password` (admin)
- Student accounts are seeded automatically

### Frontend (Next.js)

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev              # http://localhost:3000
```

Make sure `NEXT_PUBLIC_API_URL` points at your running Laravel API.

## Routes

| Page | Description |
|------|-------------|
| `/` | Browse all lost & found items |
| `/report-lost` | Report a lost item (student) |
| `/report-found` | Report a found item (student) |
| `/items/[id]` | View item details & submit claim |
| `/dashboard` | Student dashboard — my items |
| `/claims` | Student claims — claim status |
| `/admin` | Admin dashboard — stats & all items |
| `/login` | Sign in |
| `/register` | Create account |

## Notes

- This is an original project built for our CS 3-1 group.
- Images are placeholder paths; configure Laravel storage (`php artisan storage:link`) for real uploads.
