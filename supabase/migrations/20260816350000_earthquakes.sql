-- Earthquake intelligence: official events, felt intensity, and damage reports.

do $$
begin
  create type public.earthquake_source as enum ('phivolcs', 'usgs', 'manual');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.earthquake_alert_level as enum (
    'info',
    'watch',
    'advisory',
    'warning'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.earthquake_intensity as enum (
    'weak',
    'light',
    'moderate',
    'strong',
    'violent'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.earthquake_damage as enum (
    'no_damage',
    'cracked_walls',
    'fallen_objects',
    'structural_damage',
    'injuries'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.earthquakes (
  id uuid primary key default gen_random_uuid(),
  source public.earthquake_source not null,
  source_event_id text not null,
  magnitude double precision not null,
  depth_km double precision,
  lat double precision not null,
  lng double precision not null,
  location_label text not null,
  occurred_at timestamptz not null,
  bulletin_url text,
  alert_level public.earthquake_alert_level not null default 'info',
  felt_count integer not null default 0,
  damage_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, source_event_id),
  constraint earthquakes_coords check (
    lat between -90 and 90 and lng between -180 and 180
  ),
  constraint earthquakes_magnitude check (magnitude between 0 and 10)
);

create index if not exists earthquakes_occurred_idx
  on public.earthquakes (occurred_at desc);
create index if not exists earthquakes_alert_idx
  on public.earthquakes (alert_level, occurred_at desc);
create index if not exists earthquakes_geo_idx
  on public.earthquakes (lat, lng);

drop trigger if exists earthquakes_set_updated_at on public.earthquakes;
create trigger earthquakes_set_updated_at
before update on public.earthquakes
for each row execute procedure public.set_updated_at();

create table if not exists public.earthquake_reports (
  id uuid primary key default gen_random_uuid(),
  earthquake_id uuid references public.earthquakes (id) on delete set null,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  intensity public.earthquake_intensity not null,
  description text not null default '',
  lat double precision not null,
  lng double precision not null,
  accuracy_m double precision,
  location_label text,
  created_at timestamptz not null default now(),
  constraint earthquake_reports_coords check (
    lat between -90 and 90 and lng between -180 and 180
  ),
  constraint earthquake_reports_description_len check (char_length(description) <= 800)
);

create index if not exists earthquake_reports_created_idx
  on public.earthquake_reports (created_at desc);
create index if not exists earthquake_reports_event_idx
  on public.earthquake_reports (earthquake_id, created_at desc);
create index if not exists earthquake_reports_geo_idx
  on public.earthquake_reports (lat, lng);

create table if not exists public.earthquake_damage_reports (
  id uuid primary key default gen_random_uuid(),
  earthquake_id uuid references public.earthquakes (id) on delete set null,
  felt_report_id uuid references public.earthquake_reports (id) on delete set null,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  damage public.earthquake_damage not null,
  description text not null default '',
  lat double precision not null,
  lng double precision not null,
  location_label text,
  created_at timestamptz not null default now(),
  constraint earthquake_damage_coords check (
    lat between -90 and 90 and lng between -180 and 180
  )
);

create index if not exists earthquake_damage_created_idx
  on public.earthquake_damage_reports (created_at desc);
create index if not exists earthquake_damage_event_idx
  on public.earthquake_damage_reports (earthquake_id, created_at desc);

create or replace function public.sync_earthquake_felt_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  target := coalesce(new.earthquake_id, old.earthquake_id);
  if target is null then
    return coalesce(new, old);
  end if;
  update public.earthquakes
  set felt_count = (
    select count(*)::int from public.earthquake_reports where earthquake_id = target
  )
  where id = target;
  return coalesce(new, old);
end;
$$;

drop trigger if exists earthquake_reports_sync_count on public.earthquake_reports;
create trigger earthquake_reports_sync_count
after insert or delete on public.earthquake_reports
for each row execute procedure public.sync_earthquake_felt_count();

create or replace function public.sync_earthquake_damage_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  target := coalesce(new.earthquake_id, old.earthquake_id);
  if target is null then
    return coalesce(new, old);
  end if;
  update public.earthquakes
  set damage_count = (
    select count(*)::int from public.earthquake_damage_reports where earthquake_id = target
  )
  where id = target;
  return coalesce(new, old);
end;
$$;

drop trigger if exists earthquake_damage_sync_count on public.earthquake_damage_reports;
create trigger earthquake_damage_sync_count
after insert or delete on public.earthquake_damage_reports
for each row execute procedure public.sync_earthquake_damage_count();

alter table public.earthquakes enable row level security;
alter table public.earthquake_reports enable row level security;
alter table public.earthquake_damage_reports enable row level security;

drop policy if exists "Authenticated users can view earthquakes" on public.earthquakes;
create policy "Authenticated users can view earthquakes"
on public.earthquakes
for select
to authenticated
using (true);

drop policy if exists "Staff can insert official earthquakes" on public.earthquakes;
create policy "Staff can insert official earthquakes"
on public.earthquakes
for insert
to authenticated
with check (public.is_staff());

drop policy if exists "Staff can update official earthquakes" on public.earthquakes;
create policy "Staff can update official earthquakes"
on public.earthquakes
for update
to authenticated
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Authenticated users can view felt reports" on public.earthquake_reports;
create policy "Authenticated users can view felt reports"
on public.earthquake_reports
for select
to authenticated
using (true);

drop policy if exists "Citizens can file felt reports" on public.earthquake_reports;
create policy "Citizens can file felt reports"
on public.earthquake_reports
for insert
to authenticated
with check (reporter_id = auth.uid());

drop policy if exists "Authenticated users can view damage reports" on public.earthquake_damage_reports;
create policy "Authenticated users can view damage reports"
on public.earthquake_damage_reports
for select
to authenticated
using (true);

drop policy if exists "Citizens can file damage reports" on public.earthquake_damage_reports;
create policy "Citizens can file damage reports"
on public.earthquake_damage_reports
for insert
to authenticated
with check (reporter_id = auth.uid());

do $$
begin
  alter publication supabase_realtime add table public.earthquakes;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.earthquake_reports;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.earthquake_damage_reports;
exception
  when duplicate_object then null;
end $$;

alter table public.earthquakes replica identity full;
alter table public.earthquake_reports replica identity full;
alter table public.earthquake_damage_reports replica identity full;

create or replace function public.upsert_official_earthquake(
  p_source public.earthquake_source,
  p_source_event_id text,
  p_magnitude double precision,
  p_depth_km double precision,
  p_lat double precision,
  p_lng double precision,
  p_location_label text,
  p_occurred_at timestamptz,
  p_bulletin_url text,
  p_alert_level public.earthquake_alert_level
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  result uuid;
begin
  insert into public.earthquakes (
    source,
    source_event_id,
    magnitude,
    depth_km,
    lat,
    lng,
    location_label,
    occurred_at,
    bulletin_url,
    alert_level
  )
  values (
    p_source,
    p_source_event_id,
    p_magnitude,
    p_depth_km,
    p_lat,
    p_lng,
    p_location_label,
    p_occurred_at,
    p_bulletin_url,
    p_alert_level
  )
  on conflict (source, source_event_id) do update
  set
    magnitude = excluded.magnitude,
    depth_km = excluded.depth_km,
    lat = excluded.lat,
    lng = excluded.lng,
    location_label = excluded.location_label,
    occurred_at = excluded.occurred_at,
    bulletin_url = excluded.bulletin_url,
    alert_level = excluded.alert_level
  returning id into result;

  return result;
end;
$$;

revoke all on function public.upsert_official_earthquake(
  public.earthquake_source,
  text,
  double precision,
  double precision,
  double precision,
  double precision,
  text,
  timestamptz,
  text,
  public.earthquake_alert_level
) from public;

grant execute on function public.upsert_official_earthquake(
  public.earthquake_source,
  text,
  double precision,
  double precision,
  double precision,
  double precision,
  text,
  timestamptz,
  text,
  public.earthquake_alert_level
) to authenticated;
