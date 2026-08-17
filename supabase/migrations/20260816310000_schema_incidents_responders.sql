-- Complete incident command model: incidents, updates, responders, assignments.
-- Existing sos_* tables stay in place for current API routes.

do $$
begin
  create type public.incident_severity as enum ('critical', 'moderate');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.assignment_status as enum (
    'assigned',
    'accepted',
    'rejected',
    'en_route',
    'on_scene',
    'completed'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.responders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  barangay_id uuid references public.barangays (id) on delete set null,
  kind public.responder_kind not null,
  unit_name text,
  badge_number text,
  is_active boolean not null default true,
  on_duty boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists responders_kind_idx on public.responders (kind, is_active);
create index if not exists responders_barangay_idx on public.responders (barangay_id, on_duty);
create index if not exists responders_duty_idx on public.responders (on_duty, kind);

create table if not exists public.incidents (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.users (id) on delete cascade,
  barangay_id uuid references public.barangays (id) on delete set null,
  type public.sos_type not null,
  status public.sos_status not null default 'reported',
  severity public.incident_severity not null default 'moderate',
  title text,
  notes text,
  lat double precision not null,
  lng double precision not null,
  accuracy_m double precision,
  location_label text,
  assigned_responder_id uuid references public.users (id) on delete set null,
  notified_count integer not null default 0,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists incidents_reporter_idx
  on public.incidents (reporter_id, created_at desc);
create index if not exists incidents_status_idx
  on public.incidents (status, created_at desc);
create index if not exists incidents_type_idx
  on public.incidents (type, status);
create index if not exists incidents_barangay_idx
  on public.incidents (barangay_id, status, created_at desc);
create index if not exists incidents_assigned_idx
  on public.incidents (assigned_responder_id, status);

create table if not exists public.incident_updates (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents (id) on delete cascade,
  actor_id uuid references public.users (id) on delete set null,
  status public.sos_status,
  title text,
  body text,
  created_at timestamptz not null default now()
);

create index if not exists incident_updates_incident_idx
  on public.incident_updates (incident_id, created_at asc);
create index if not exists incident_updates_actor_idx
  on public.incident_updates (actor_id, created_at desc);

create table if not exists public.responder_assignments (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents (id) on delete cascade,
  responder_id uuid not null references public.responders (id) on delete cascade,
  assigned_by uuid references public.users (id) on delete set null,
  status public.assignment_status not null default 'assigned',
  notes text,
  assigned_at timestamptz not null default now(),
  accepted_at timestamptz,
  completed_at timestamptz,
  unique (incident_id, responder_id)
);

create index if not exists responder_assignments_incident_idx
  on public.responder_assignments (incident_id, assigned_at desc);
create index if not exists responder_assignments_responder_idx
  on public.responder_assignments (responder_id, status, assigned_at desc);

drop trigger if exists incidents_set_updated_at on public.incidents;
create trigger incidents_set_updated_at
before update on public.incidents
for each row execute procedure public.set_updated_at();

drop trigger if exists responders_set_updated_at on public.responders;
create trigger responders_set_updated_at
before update on public.responders
for each row execute procedure public.set_updated_at();

insert into public.responders (user_id, kind, unit_name, barangay_id)
select
  p.id,
  coalesce(p.responder_kind, 'barangay'),
  coalesce(p.full_name, 'Responder unit'),
  p.barangay_id
from public.profiles p
where p.role = 'responder'
on conflict (user_id) do nothing;

create or replace function public.ensure_responder_roster()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'responder' then
    insert into public.responders (user_id, kind, unit_name, barangay_id)
    values (
      new.id,
      coalesce(new.responder_kind, 'barangay'),
      coalesce(new.full_name, 'Responder unit'),
      new.barangay_id
    )
    on conflict (user_id) do update
      set
        kind = excluded.kind,
        barangay_id = excluded.barangay_id,
        is_active = true;
  elsif tg_op = 'UPDATE' and old.role = 'responder' and new.role is distinct from 'responder' then
    update public.responders
    set is_active = false
    where user_id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_ensure_responder on public.profiles;
create trigger profiles_ensure_responder
after insert or update of role, responder_kind, barangay_id on public.profiles
for each row execute procedure public.ensure_responder_roster();

create or replace function public.can_view_incident(target_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.incidents i
    where i.id = target_id
      and (
        i.reporter_id = auth.uid()
        or i.assigned_responder_id = auth.uid()
        or public.is_staff()
      )
  );
$$;

create or replace function public.record_incident_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.incident_updates (incident_id, actor_id, status, title, body)
    values (
      new.id,
      auth.uid(),
      new.status,
      'Status updated',
      'Status updated to ' || replace(new.status::text, '_', ' ')
    );
  end if;

  if new.status = 'resolved' and old.status is distinct from 'resolved' then
    new.resolved_at := coalesce(new.resolved_at, now());
  end if;

  return new;
end;
$$;

drop trigger if exists incidents_status_change on public.incidents;
create trigger incidents_status_change
before update of status on public.incidents
for each row execute procedure public.record_incident_status_change();

create or replace function public.notify_incident_opened()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.incident_updates (incident_id, actor_id, status, title, body)
  values (
    new.id,
    new.reporter_id,
    'reported',
    'Incident reported',
    'SOS received. Command dispatch opened the incident.'
  );

  return new;
end;
$$;

drop trigger if exists incidents_after_insert on public.incidents;
create trigger incidents_after_insert
after insert on public.incidents
for each row execute procedure public.notify_incident_opened();

create or replace function public.sync_assignment_to_incident()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  assignee uuid;
begin
  select user_id into assignee
  from public.responders
  where id = new.responder_id;

  if new.status in ('assigned', 'accepted') then
    update public.incidents
    set
      assigned_responder_id = assignee,
      status = case
        when status = 'reported' then 'assigned'::public.sos_status
        else status
      end
    where id = new.incident_id;
  end if;

  if new.status = 'rejected' then
    update public.incidents
    set assigned_responder_id = null
    where id = new.incident_id
      and assigned_responder_id = assignee;
  end if;

  if new.status = 'completed' then
    new.completed_at := coalesce(new.completed_at, now());
  end if;

  if new.status = 'accepted' then
    new.accepted_at := coalesce(new.accepted_at, now());
  end if;

  return new;
end;
$$;

drop trigger if exists responder_assignments_sync on public.responder_assignments;
create trigger responder_assignments_sync
before insert or update on public.responder_assignments
for each row execute procedure public.sync_assignment_to_incident();

alter table public.incidents enable row level security;
alter table public.incident_updates enable row level security;
alter table public.responders enable row level security;
alter table public.responder_assignments enable row level security;

drop policy if exists "Reporters and staff can view incidents" on public.incidents;
create policy "Reporters and staff can view incidents"
on public.incidents
for select
using (
  reporter_id = auth.uid()
  or assigned_responder_id = auth.uid()
  or public.is_staff()
);

drop policy if exists "Authenticated users can file incidents" on public.incidents;
create policy "Authenticated users can file incidents"
on public.incidents
for insert
with check (reporter_id = auth.uid());

drop policy if exists "Staff can update incidents" on public.incidents;
create policy "Staff can update incidents"
on public.incidents
for update
using (public.is_staff())
with check (public.is_staff());

drop policy if exists "Admins can delete incidents" on public.incidents;
create policy "Admins can delete incidents"
on public.incidents
for delete
using (public.is_admin());

drop policy if exists "Visible incident updates follow the incident" on public.incident_updates;
create policy "Visible incident updates follow the incident"
on public.incident_updates
for select
using (public.can_view_incident(incident_id));

drop policy if exists "Staff can post incident updates" on public.incident_updates;
create policy "Staff can post incident updates"
on public.incident_updates
for insert
with check (
  public.can_view_incident(incident_id)
  and (actor_id = auth.uid() or public.is_staff())
);

drop policy if exists "Responders can view the roster" on public.responders;
create policy "Responders can view the roster"
on public.responders
for select
using (user_id = auth.uid() or public.is_staff());

drop policy if exists "Admins can manage responders" on public.responders;
create policy "Admins can manage responders"
on public.responders
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Responders can update their duty status" on public.responders;
create policy "Responders can update their duty status"
on public.responders
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Assignment participants can view assignments" on public.responder_assignments;
create policy "Assignment participants can view assignments"
on public.responder_assignments
for select
using (
  public.is_staff()
  or public.can_view_incident(incident_id)
  or exists (
    select 1 from public.responders r
    where r.id = responder_id and r.user_id = auth.uid()
  )
);

drop policy if exists "Staff can create assignments" on public.responder_assignments;
create policy "Staff can create assignments"
on public.responder_assignments
for insert
with check (public.is_staff());

drop policy if exists "Staff and assigned units can update assignments" on public.responder_assignments;
create policy "Staff and assigned units can update assignments"
on public.responder_assignments
for update
using (
  public.is_staff()
  or exists (
    select 1 from public.responders r
    where r.id = responder_id and r.user_id = auth.uid()
  )
)
with check (
  public.is_staff()
  or exists (
    select 1 from public.responders r
    where r.id = responder_id and r.user_id = auth.uid()
  )
);

alter table public.incidents replica identity full;
alter table public.incident_updates replica identity full;
alter table public.responder_assignments replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.incidents;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.incident_updates;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.responder_assignments;
exception
  when duplicate_object then null;
end $$;
