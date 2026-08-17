-- SumbongAI auth: profiles, roles, and RLS
create type public.user_role as enum ('citizen', 'responder', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  mobile_number text,
  location text not null default 'Calamba City',
  role public.user_role not null default 'citizen',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);

alter table public.profiles enable row level security;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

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
  end if;

  return new;
end;
$$;

create trigger profiles_protect_role
before update on public.profiles
for each row execute procedure public.protect_profile_role();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    mobile_number,
    location,
    role,
    avatar_url
  )
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      ''
    ),
    new.raw_user_meta_data->>'mobile_number',
    coalesce(new.raw_user_meta_data->>'location', 'Calamba City'),
    'citizen',
    coalesce(
      new.raw_user_meta_data->>'avatar_url',
      new.raw_user_meta_data->>'picture'
    )
  );

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create policy "Users can view their own profile"
on public.profiles
for select
using (auth.uid() = id);

create policy "Responders and admins can view profiles"
on public.profiles
for select
using (public.current_user_role() in ('responder', 'admin'));

create policy "Users can insert their own profile"
on public.profiles
for insert
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- Promote the first admin after signup:
-- update public.profiles set role = 'admin' where id = '<user-uuid>';
