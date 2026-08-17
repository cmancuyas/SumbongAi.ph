-- Unified notifications, emergency contacts, and announcement barangay scope.

do $$
begin
  create type public.notification_kind as enum (
    'incident_new',
    'incident_update',
    'responder_assigned',
    'announcement',
    'marketplace',
    'system'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.contact_kind as enum ('personal', 'official');
exception
  when duplicate_object then null;
end $$;

alter table public.announcements
  add column if not exists barangay_id uuid references public.barangays (id) on delete set null;

create index if not exists announcements_barangay_idx
  on public.announcements (barangay_id, status, created_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.users (id) on delete cascade,
  kind public.notification_kind not null default 'system',
  title text not null,
  body text not null,
  incident_id uuid references public.incidents (id) on delete cascade,
  announcement_id uuid references public.announcements (id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_recipient_idx
  on public.notifications (recipient_id, created_at desc);
create index if not exists notifications_unread_idx
  on public.notifications (recipient_id, created_at desc)
  where read_at is null;
create index if not exists notifications_incident_idx
  on public.notifications (incident_id, created_at desc);

create table if not exists public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  kind public.contact_kind not null default 'personal',
  user_id uuid references public.users (id) on delete cascade,
  barangay_id uuid references public.barangays (id) on delete set null,
  name text not null,
  relationship text,
  agency text,
  phone text not null,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint emergency_contacts_owner_check check (
    (kind = 'personal' and user_id is not null)
    or kind = 'official'
  )
);

create unique index if not exists emergency_contacts_official_unique
  on public.emergency_contacts (agency, name)
  where kind = 'official';

create index if not exists emergency_contacts_user_idx
  on public.emergency_contacts (user_id, is_primary desc);
create index if not exists emergency_contacts_official_idx
  on public.emergency_contacts (kind, barangay_id)
  where kind = 'official';

drop trigger if exists emergency_contacts_set_updated_at on public.emergency_contacts;
create trigger emergency_contacts_set_updated_at
before update on public.emergency_contacts
for each row execute procedure public.set_updated_at();

insert into public.emergency_contacts (kind, name, agency, phone, relationship)
values
  ('official', 'BFP Calamba City', 'BFP', '911', 'Fire and rescue'),
  ('official', 'PNP Calamba City', 'PNP', '117', 'Police'),
  ('official', 'CDRRMO Calamba', 'CDRRMO', '(049) 545-6789', 'Disaster risk reduction'),
  ('official', 'Calamba Medical Center', 'Hospital', '(049) 545-9111', 'Emergency room'),
  ('official', 'Philippine Red Cross Laguna', 'Red Cross', '143', 'Medical aid')
on conflict (agency, name) where (kind = 'official') do nothing;

create or replace function public.fanout_incident_notifications()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recipient record;
  type_label text;
  notified integer := 0;
begin
  type_label := initcap(replace(new.type::text, '_', ' '));

  for recipient in
    select u.id
    from public.users u
    join public.profiles p on p.id = u.id
    where p.role in ('responder', 'admin')
      and p.account_status = 'active'
      and u.id is distinct from new.reporter_id
  loop
    insert into public.notifications (
      recipient_id,
      kind,
      title,
      body,
      incident_id
    )
    values (
      recipient.id,
      'incident_new',
      'SOS · ' || type_label,
      'New emergency at '
        || coalesce(new.location_label, new.lat::text || ', ' || new.lng::text)
        || '.',
      new.id
    );
    notified := notified + 1;
  end loop;

  update public.incidents
  set notified_count = notified
  where id = new.id;

  return new;
end;
$$;

drop trigger if exists incidents_fanout_notifications on public.incidents;
create trigger incidents_fanout_notifications
after insert on public.incidents
for each row execute procedure public.fanout_incident_notifications();

create or replace function public.notify_assignment_posted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  assignee uuid;
  reporter uuid;
begin
  select r.user_id, i.reporter_id
  into assignee, reporter
  from public.responders r
  join public.incidents i on i.id = new.incident_id
  where r.id = new.responder_id;

  if assignee is not null then
    insert into public.notifications (recipient_id, kind, title, body, incident_id)
    values (
      assignee,
      'responder_assigned',
      'You were assigned to an incident',
      'Open the responder queue to accept or navigate.',
      new.incident_id
    );
  end if;

  if reporter is not null then
    insert into public.notifications (recipient_id, kind, title, body, incident_id)
    values (
      reporter,
      'responder_assigned',
      'A responder was assigned',
      'A unit accepted your emergency and is preparing to move.',
      new.incident_id
    );
  end if;

  return new;
end;
$$;

drop trigger if exists responder_assignments_notify on public.responder_assignments;
create trigger responder_assignments_notify
after insert on public.responder_assignments
for each row execute procedure public.notify_assignment_posted();

create or replace function public.notify_announcement_posted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'published'
     and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    insert into public.notifications (recipient_id, kind, title, body, announcement_id)
    select
      u.id,
      'announcement',
      new.title,
      new.body,
      new.id
    from public.users u
    join public.profiles p on p.id = u.id
    where p.account_status = 'active'
      and (
        new.barangay_id is null
        or p.barangay_id is null
        or p.barangay_id = new.barangay_id
      );
  end if;

  return new;
end;
$$;

drop trigger if exists announcements_notify_posted on public.announcements;
create trigger announcements_notify_posted
after insert or update of status on public.announcements
for each row execute procedure public.notify_announcement_posted();

alter table public.notifications enable row level security;
alter table public.emergency_contacts enable row level security;

drop policy if exists "Recipients can view their notifications" on public.notifications;
create policy "Recipients can view their notifications"
on public.notifications
for select
using (recipient_id = auth.uid());

drop policy if exists "Recipients can mark notifications read" on public.notifications;
create policy "Recipients can mark notifications read"
on public.notifications
for update
using (recipient_id = auth.uid())
with check (recipient_id = auth.uid());

drop policy if exists "Staff can insert notifications" on public.notifications;
create policy "Staff can insert notifications"
on public.notifications
for insert
with check (public.is_staff() or recipient_id = auth.uid());

drop policy if exists "Users can view their emergency contacts" on public.emergency_contacts;
create policy "Users can view their emergency contacts"
on public.emergency_contacts
for select
using (
  kind = 'official'
  or user_id = auth.uid()
  or public.is_staff()
);

drop policy if exists "Users can add personal emergency contacts" on public.emergency_contacts;
create policy "Users can add personal emergency contacts"
on public.emergency_contacts
for insert
with check (
  (kind = 'personal' and user_id = auth.uid())
  or (kind = 'official' and public.is_admin())
);

drop policy if exists "Users can update their emergency contacts" on public.emergency_contacts;
create policy "Users can update their emergency contacts"
on public.emergency_contacts
for update
using (
  (kind = 'personal' and user_id = auth.uid())
  or public.is_admin()
)
with check (
  (kind = 'personal' and user_id = auth.uid())
  or public.is_admin()
);

drop policy if exists "Users can delete their emergency contacts" on public.emergency_contacts;
create policy "Users can delete their emergency contacts"
on public.emergency_contacts
for delete
using (
  (kind = 'personal' and user_id = auth.uid())
  or public.is_admin()
);

alter table public.notifications replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception
  when duplicate_object then null;
end $$;
