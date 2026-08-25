# StudentOneStop

Student career platform with Supabase authentication and PostgreSQL persistence.

## One-time Supabase setup

1. Create a project at [Supabase](https://supabase.com/dashboard).
2. Open **SQL Editor**, paste and run `supabase/migrations/20260825_initial_schema.sql`.
3. Copy `.env.example` to `.env` and fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the project's **Connect** settings. Do not put the service-role key in `.env`.
4. Create the first admin account through the website, then run this in the SQL Editor (with that email):

   ```sql
   update public.profiles set role = 'admin' where email = 'your-admin-email@example.com';
   ```

5. Install packages and start the app:

   ```bash
   npm install
   npm run dev
   ```

## Database-backed flows

- Supabase Auth: secure sign-up, sign-in and sign-out
- `profiles`: student details and role-based access
- `hackathons`: admin publishing and student listing
- `hackathon_registrations`: team join/create requests and admin desk updates
- `support_tickets`: student issues and admin resolution
- `announcements`: admin broadcasts and student feed

Row Level Security (RLS) is defined in the migration, so students can access only their own profile, registrations and tickets. Admins can manage platform data.
