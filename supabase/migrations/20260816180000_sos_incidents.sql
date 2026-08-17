-- SumbongAI SOS emergency incidents, status timeline, and responder alerts

create type public.sos_type as enum (
  'ambulance',
  'fire',
  'police',
  'flood',
  'accident',
  'other'
);

create type public.sos_status as enum (
  'reported',
  'assigned',
  'en_route',
  'on_scene',
  'resolved'
);

create table public.sos_incidents (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users (id) on delete cascade,
  type public.sos_type not null,
  status public.sos_status not null default 'reported',
  lat double precision not null,
  lng double precision not null,
  accuracy_m double precision,
  location_label text,
  notes text,
  assigned_responder_id uuid references auth.users (id) on delete set null,
  notified_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sos_incidents_reporter_idx on public.sos_incidents (reporter_id, created_at desc);
create index sos_incidents_status_idx on public.sos_incidents (status);
create index sos_incidents_type_idx on public.sos_incidents (type);

create table public.sos_status_events (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.sos_incidents (id) on delete cascade,
  status public.sos_status not null,
  detail text,
  actor_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index sos_status_events_incident_idx
  on public.sos_status_events (incident_id, created_at asc);

create table public.sos_notifications (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.sos_incidents (id) on delete cascade,
  recipient_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index sos_notifications_recipient_idx
  on public.sos_notifications (recipient_id, created_at desc);

alter table public.sos_incidents enable row level security;
alter table public.sos_status_events enable row level security;
alter table public.sos_notifications enable row level security;

create trigger sos_incidents_set_updated_at
before update on public.sos_incidents
for each row execute procedure public.set_updated_at();

create or replace function public.can_view_sos_incident(target_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.sos_incidents i
    where i.id = target_id
      and (
        i.reporter_id = auth.uid()
        or public.current_user_role() in ('responder', 'admin')
      )
  );
$$;

create or replace function public.notify_sos_responders()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recipient record;
  notified integer := 0;
  type_label text;
begin
  type_label := initcap(replace(new.type::text, '_', ' '));

  insert into public.sos_status_events (incident_id, status, detail, actor_id)
  values (
    new.id,
    'reported',
    'SOS received. Command dispatch opened the incident.',
    new.reporter_id
  );

  for recipient in
    select id
    from public.profiles
    where role in ('responder', 'admin')
      and id is distinct from new.reporter_id
  loop
    insert into public.sos_notifications (incident_id, recipient_id, title, body)
    values (
      new.id,
      recipient.id,
      'SOS · ' || type_label,
      'New emergency at '
        || coalesce(new.location_label, new.lat::text || ', ' || new.lng::text)
        || '. Open live status.'
    );
    notified := notified + 1;
  end loop;

  update public.sos_incidents
  set notified_count = notified
  where id = new.id;

  return new;
end;
$$;

create trigger sos_incidents_after_insert
after insert on public.sos_incidents
for each row execute procedure public.notify_sos_responders();

create or replace function public.record_sos_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.sos_status_events (incident_id, status, detail, actor_id)
    values (
      new.id,
      new.status,
      'Status updated to ' || replace(new.status::text, '_', ' '),
      auth.uid()
    );
  end if;
  return new;
end;
$$;

create trigger sos_incidents_status_change
after update of status on public.sos_incidents
for each row execute procedure public.record_sos_status_change();

create policy "Reporters and staff can view SOS incidents"
on public.sos_incidents
for select
using (
  reporter_id = auth.uid()
  or public.current_user_role() in ('responder', 'admin')
);

create policy "Authenticated users can file SOS incidents"
on public.sos_incidents
for insert
with check (reporter_id = auth.uid());

create policy "Staff can update SOS incidents"
on public.sos_incidents
for update
using (public.current_user_role() in ('responder', 'admin'))
with check (public.current_user_role() in ('responder', 'admin'));

create policy "Visible SOS events follow the incident"
on public.sos_status_events
for select
using (public.can_view_sos_incident(incident_id));

create policy "Recipients can view their SOS alerts"
on public.sos_notifications
for select
using (recipient_id = auth.uid());

create policy "Recipients can mark SOS alerts read"
on public.sos_notifications
for update
using (recipient_id = auth.uid())
with check (recipient_id = auth.uid());
