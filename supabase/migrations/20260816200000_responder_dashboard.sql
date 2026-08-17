-- Responder units, assignment responses, and realtime dispatch

create type public.responder_kind as enum (
  'firefighter',
  'rescue_volunteer',
  'ambulance',
  'barangay'
);

alter table public.profiles
  add column if not exists responder_kind public.responder_kind;

create type public.sos_response_action as enum ('accepted', 'rejected');

create table public.sos_responses (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.sos_incidents (id) on delete cascade,
  responder_id uuid not null references auth.users (id) on delete cascade,
  action public.sos_response_action not null,
  created_at timestamptz not null default now(),
  unique (incident_id, responder_id)
);

create index sos_responses_incident_idx on public.sos_responses (incident_id);
create index sos_responses_responder_idx on public.sos_responses (responder_id, created_at desc);

alter table public.sos_responses enable row level security;

create policy "Staff can view SOS responses"
on public.sos_responses
for select
using (public.current_user_role() in ('responder', 'admin'));

create policy "Staff can file SOS responses"
on public.sos_responses
for insert
with check (
  responder_id = auth.uid()
  and public.current_user_role() in ('responder', 'admin')
);

create policy "Staff can update their SOS responses"
on public.sos_responses
for update
using (
  responder_id = auth.uid()
  and public.current_user_role() in ('responder', 'admin')
)
with check (responder_id = auth.uid());

do $$
begin
  alter publication supabase_realtime add table public.sos_incidents;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.sos_responses;
exception
  when duplicate_object then null;
end $$;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if public.current_user_role() is distinct from 'admin' then
    new.role := old.role;
    new.responder_kind := old.responder_kind;
  end if;

  return new;
end;
$$;

drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
on public.profiles
for update
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');
