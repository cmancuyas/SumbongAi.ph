-- Barangay admin portal: citizens, announcements, broadcasts, reports

do $$
begin
  create type public.account_status as enum ('active', 'suspended');
exception
  when duplicate_object then null;
end $$;

alter table public.profiles
  add column if not exists account_status public.account_status not null default 'active';

do $$
begin
  create type public.announcement_priority as enum ('normal', 'urgent');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.publish_status as enum ('draft', 'published');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  source text not null default 'Barangay Hall',
  priority public.announcement_priority not null default 'normal',
  status public.publish_status not null default 'draft',
  author_id uuid references auth.users (id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists announcements_status_idx
  on public.announcements (status, created_at desc);

create trigger announcements_set_updated_at
before update on public.announcements
for each row execute procedure public.set_updated_at();

alter table public.announcements enable row level security;

create policy "Published announcements are public"
on public.announcements
for select
using (status = 'published' or public.current_user_role() in ('responder', 'admin'));

create policy "Admins can insert announcements"
on public.announcements
for insert
with check (public.current_user_role() = 'admin');

create policy "Admins can update announcements"
on public.announcements
for update
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

create policy "Admins can delete announcements"
on public.announcements
for delete
using (public.current_user_role() = 'admin');

do $$
begin
  create type public.broadcast_severity as enum ('info', 'warning', 'critical');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.broadcast_audience as enum ('all', 'citizens', 'responders');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.broadcast_status as enum ('draft', 'sent');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.emergency_broadcasts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  severity public.broadcast_severity not null default 'warning',
  audience public.broadcast_audience not null default 'all',
  status public.broadcast_status not null default 'draft',
  reach_count integer not null default 0,
  author_id uuid references auth.users (id) on delete set null,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists emergency_broadcasts_created_idx
  on public.emergency_broadcasts (created_at desc);

alter table public.emergency_broadcasts enable row level security;

create policy "Staff can view broadcasts"
on public.emergency_broadcasts
for select
using (public.current_user_role() in ('responder', 'admin'));

create policy "Admins can insert broadcasts"
on public.emergency_broadcasts
for insert
with check (public.current_user_role() = 'admin');

create policy "Admins can update broadcasts"
on public.emergency_broadcasts
for update
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

do $$
begin
  create type public.report_status as enum ('pending', 'verified', 'dispatched', 'rejected');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.citizen_reports (
  id uuid primary key default gen_random_uuid(),
  type public.sos_type not null,
  title text not null,
  address text not null,
  summary text not null default '',
  reporter_name text not null default 'Citizen',
  reporter_id uuid references auth.users (id) on delete set null,
  status public.report_status not null default 'pending',
  incident_id uuid references public.sos_incidents (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists citizen_reports_status_idx
  on public.citizen_reports (status, created_at desc);

alter table public.citizen_reports enable row level security;

create policy "Staff can view citizen reports"
on public.citizen_reports
for select
using (public.current_user_role() in ('responder', 'admin'));

create policy "Citizens can file reports"
on public.citizen_reports
for insert
with check (auth.uid() = reporter_id or public.current_user_role() = 'admin');

create policy "Admins can update citizen reports"
on public.citizen_reports
for update
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');
