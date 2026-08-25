create extension if not exists "pgcrypto";
create type public.user_role as enum ('student', 'admin', 'recruiter');
create type public.registration_status as enum ('pending', 'approved', 'rejected');
create type public.ticket_status as enum ('open', 'resolved');

create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, full_name text not null default '', email text not null, role public.user_role not null default 'student', age integer, college text, year text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.hackathons (id uuid primary key default gen_random_uuid(), name text not null, organizer text, event_date date, deadline date, mode text not null default 'Online', prize text, tags text[] not null default '{}', created_by uuid references public.profiles(id), created_at timestamptz not null default now());
create table public.hackathon_registrations (id uuid primary key default gen_random_uuid(), hackathon_id uuid not null references public.hackathons(id) on delete cascade, student_id uuid not null references public.profiles(id) on delete cascade, registration_type text not null check (registration_type in ('join', 'create')), phone text not null, branch text not null, team_name text not null, team_size text not null, team_role text not null, skills text not null, github_url text not null, linkedin_url text not null, status public.registration_status not null default 'pending', table_number text, coupon_status text not null default 'Pending', created_at timestamptz not null default now());
create table public.support_tickets (id uuid primary key default gen_random_uuid(), reporter_id uuid not null references public.profiles(id) on delete cascade, hackathon_id uuid references public.hackathons(id) on delete set null, issue_type text not null, description text not null, status public.ticket_status not null default 'open', resolved_at timestamptz, created_at timestamptz not null default now());
create table public.announcements (id uuid primary key default gen_random_uuid(), title text not null, content text not null, created_by uuid references public.profiles(id), created_at timestamptz not null default now());

insert into public.hackathons (name, organizer, event_date, deadline, mode, prize, tags) values
('Smart India Hackathon', 'Government of India', '2026-09-15', '2026-09-05', 'Online', '₹1,00,000', array['AI', 'Web', 'Innovation']),
('Google Solution Challenge', 'Google', '2026-09-22', '2026-09-12', 'Online', '₹75,000', array['AI', 'Cloud', 'Android']),
('Microsoft Imagine Cup', 'Microsoft', '2026-10-01', '2026-09-20', 'Online', '₹2,00,000', array['Azure', 'AI', 'Startup']),
('TechFest Hackathon', 'IIT Bombay', '2026-10-10', '2026-09-30', 'Offline', '₹1,50,000', array['Coding', 'Robotics', 'Web']);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$ begin insert into public.profiles (id, full_name, email) values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email); return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;
alter table public.profiles enable row level security; alter table public.hackathons enable row level security; alter table public.hackathon_registrations enable row level security; alter table public.support_tickets enable row level security; alter table public.announcements enable row level security;
create policy "read own profile or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "update own profile or admin" on public.profiles for update using (id = auth.uid() or public.is_admin());
create policy "read hackathons" on public.hackathons for select using (auth.uid() is not null);
create policy "admin manage hackathons" on public.hackathons for all using (public.is_admin()) with check (public.is_admin());
create policy "students manage own registrations" on public.hackathon_registrations for all using (student_id = auth.uid() or public.is_admin()) with check (student_id = auth.uid() or public.is_admin());
create policy "users read tickets" on public.support_tickets for select using (reporter_id = auth.uid() or public.is_admin());
create policy "users create tickets" on public.support_tickets for insert with check (reporter_id = auth.uid());
create policy "admin updates tickets" on public.support_tickets for update using (public.is_admin());
create policy "read announcements" on public.announcements for select using (auth.uid() is not null);
create policy "admin manage announcements" on public.announcements for all using (public.is_admin()) with check (public.is_admin());
-- After that account signs up, promote it manually:
-- update public.profiles set role = 'admin' where email = 'admin@example.com';
