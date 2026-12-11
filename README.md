# StudentHive

Student Dorm & Boarding House Marketplace — a CS 3-1 application development project.

Students can browse and compare boarding houses/dormitories near campus, save favorites, and request room bookings. Landlords can manage their listings and respond to booking requests. Admins oversee accounts.

## Tech stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend:** Laravel 13 PHP API, SQLite (dev), REST routes
- **Auth:** Laravel built-in token guard (`api_token`), stored in `localStorage`

## Folder structure

```
backend/        Laravel API (routes/api.php, app/Http/Controllers, app/Models, database/)
frontend/       Next.js app (app/(site), app/dashboard, app/landlord, app/favorites, ...)
```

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

Seed accounts (password `password`):
- `admin@studenthive.test` (admin)
- landlord & student accounts are seeded automatically

### Frontend (Next.js)

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev              # http://localhost:3000
```

Make sure `NEXT_PUBLIC_API_URL` points at your running Laravel API.

## Features

- Browse boarding houses & dorms with filters
- Listing details, photos, rooms, amenities, reviews
- Student: favorites, booking requests, booking history
- Landlord: create/edit listings, manage rooms, respond to bookings
- Auth: register (student/landlord), login, logout

## Notes

- This is an original project built for our CS 3-1 group. It takes architectural inspiration (Next.js + Laravel API) from reference materials but uses its own domain, data, and code.
- Images are placeholder paths; configure Laravel storage (`php artisan storage:link`) for real uploads.
