-- Flood reporting: community reports, photos, and confirmations.

do $$
begin
  create type public.flood_level as enum (
    'passable',
    'knee_deep',
    'waist_deep',
    'dangerous'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.flood_report_status as enum (
    'active',
    'receding',
    'resolved'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.flood_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users (id) on delete cascade,
  level public.flood_level not null,
  status public.flood_report_status not null default 'active',
  description text not null default '',
  lat double precision not null,
  lng double precision not null,
  accuracy_m double precision,
  location_label text,
  confirmation_count integer not null default 0,
  photo_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint flood_reports_description_len check (char_length(description) <= 800),
  constraint flood_reports_coords check (
    lat between -90 and 90 and lng between -180 and 180
  )
);

create index if not exists flood_reports_created_idx
  on public.flood_reports (status, created_at desc);
create index if not exists flood_reports_geo_idx
  on public.flood_reports (lat, lng);

drop trigger if exists flood_reports_set_updated_at on public.flood_reports;
create trigger flood_reports_set_updated_at
before update on public.flood_reports
for each row execute procedure public.set_updated_at();

create table if not exists public.flood_photos (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.flood_reports (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists flood_photos_report_idx
  on public.flood_photos (report_id, sort_order);

create table if not exists public.flood_confirmations (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.flood_reports (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (report_id, user_id)
);

create index if not exists flood_confirmations_report_idx
  on public.flood_confirmations (report_id, created_at desc);

create or replace function public.sync_flood_confirmation_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  target := coalesce(new.report_id, old.report_id);
  update public.flood_reports
  set confirmation_count = (
    select count(*)::int from public.flood_confirmations where report_id = target
  )
  where id = target;
  return coalesce(new, old);
end;
$$;

drop trigger if exists flood_confirmations_sync_count on public.flood_confirmations;
create trigger flood_confirmations_sync_count
after insert or delete on public.flood_confirmations
for each row execute procedure public.sync_flood_confirmation_count();

create or replace function public.sync_flood_photo_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  target := coalesce(new.report_id, old.report_id);
  update public.flood_reports
  set photo_count = (
    select count(*)::int from public.flood_photos where report_id = target
  )
  where id = target;
  return coalesce(new, old);
end;
$$;

drop trigger if exists flood_photos_sync_count on public.flood_photos;
create trigger flood_photos_sync_count
after insert or delete on public.flood_photos
for each row execute procedure public.sync_flood_photo_count();

alter table public.flood_reports enable row level security;
alter table public.flood_photos enable row level security;
alter table public.flood_confirmations enable row level security;

drop policy if exists "Authenticated users can view flood reports" on public.flood_reports;
create policy "Authenticated users can view flood reports"
on public.flood_reports
for select
to authenticated
using (true);

drop policy if exists "Citizens can file flood reports" on public.flood_reports;
create policy "Citizens can file flood reports"
on public.flood_reports
for insert
to authenticated
with check (reporter_id = auth.uid());

drop policy if exists "Staff can update flood reports" on public.flood_reports;
create policy "Staff can update flood reports"
on public.flood_reports
for update
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Authenticated users can view flood photos" on public.flood_photos;
create policy "Authenticated users can view flood photos"
on public.flood_photos
for select
to authenticated
using (true);

drop policy if exists "Reporters can add flood photos" on public.flood_photos;
create policy "Reporters can add flood photos"
on public.flood_photos
for insert
to authenticated
with check (
  reporter_id = auth.uid()
  and exists (
    select 1
    from public.flood_reports r
    where r.id = report_id
      and r.reporter_id = auth.uid()
  )
);

drop policy if exists "Authenticated users can view flood confirmations" on public.flood_confirmations;
create policy "Authenticated users can view flood confirmations"
on public.flood_confirmations
for select
to authenticated
using (true);

drop policy if exists "Citizens can confirm flood reports" on public.flood_confirmations;
create policy "Citizens can confirm flood reports"
on public.flood_confirmations
for insert
to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1
    from public.flood_reports r
    where r.id = report_id
      and r.reporter_id <> auth.uid()
  )
);

insert into storage.buckets (id, name, public)
values ('flood-photos', 'flood-photos', true)
on conflict (id) do nothing;

drop policy if exists "Public can view flood photos" on storage.objects;
create policy "Public can view flood photos"
on storage.objects
for select
using (bucket_id = 'flood-photos');

drop policy if exists "Users can upload flood photos" on storage.objects;
create policy "Users can upload flood photos"
on storage.objects
for insert
with check (
  bucket_id = 'flood-photos'
  and auth.uid()::text = (storage.foldername(name))[1]
);

do $$
begin
  alter publication supabase_realtime add table public.flood_reports;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.flood_photos;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.flood_confirmations;
exception
  when duplicate_object then null;
end $$;

alter table public.flood_reports replica identity full;
alter table public.flood_photos replica identity full;
alter table public.flood_confirmations replica identity full;
