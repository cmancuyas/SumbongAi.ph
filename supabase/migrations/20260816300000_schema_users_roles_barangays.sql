-- Complete schema foundations: users, roles, barangays, and profile links.
-- public.users is the app directory. Identity remains auth.users.

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  constraint roles_slug_check check (slug in ('citizen', 'responder', 'admin'))
);

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  phone text,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists users_email_idx on public.users (email);
create index if not exists users_last_seen_idx on public.users (last_seen_at desc);

create table if not exists public.barangays (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  city text not null default 'Calamba City',
  province text not null default 'Laguna',
  lat double precision,
  lng double precision,
  captain_name text,
  contact_number text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists barangays_city_idx on public.barangays (city, name);
create index if not exists barangays_active_idx on public.barangays (is_active, name);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  role_id uuid not null references public.roles (id) on delete cascade,
  assigned_at timestamptz not null default now(),
  assigned_by uuid references public.users (id) on delete set null,
  unique (user_id, role_id)
);

create index if not exists user_roles_user_idx on public.user_roles (user_id);
create index if not exists user_roles_role_idx on public.user_roles (role_id);

alter table public.profiles
  add column if not exists barangay_id uuid references public.barangays (id) on delete set null;

create index if not exists profiles_barangay_idx on public.profiles (barangay_id);

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
before update on public.users
for each row execute procedure public.set_updated_at();

drop trigger if exists barangays_set_updated_at on public.barangays;
create trigger barangays_set_updated_at
before update on public.barangays
for each row execute procedure public.set_updated_at();

insert into public.roles (slug, name, description)
values
  ('citizen', 'Citizen', 'Residents who file SOS reports and browse community intel'),
  ('responder', 'Responder', 'BFP, PNP, EMS, rescue, and barangay units'),
  ('admin', 'Admin', 'Barangay command and portal operators')
on conflict (slug) do nothing;

insert into public.users (id, email, phone, created_at)
select id, email, phone, created_at
from auth.users
on conflict (id) do nothing;

do $$
begin
  alter table public.profiles
    add constraint profiles_users_id_fkey
    foreign key (id) references public.users (id) on delete cascade;
exception
  when duplicate_object then null;
end $$;

insert into public.user_roles (user_id, role_id)
select p.id, r.id
from public.profiles p
join public.roles r on r.slug = p.role::text
on conflict (user_id, role_id) do nothing;

insert into public.barangays (name, slug, lat, lng) values
  ('Barangay 1', 'barangay-1', 14.2118, 121.1659),
  ('Barangay 2', 'barangay-2', 14.2124, 121.1668),
  ('Barangay 3', 'barangay-3', 14.2106, 121.1674),
  ('Barangay 4', 'barangay-4', 14.2098, 121.1651),
  ('Barangay 5', 'barangay-5', 14.2132, 121.1644),
  ('Barangay 6', 'barangay-6', 14.2141, 121.1662),
  ('Barangay 7', 'barangay-7', 14.2112, 121.1638),
  ('Bagong Kalsada', 'bagong-kalsada', 14.2054, 121.1722),
  ('Banadero', 'banadero', 14.2186, 121.1548),
  ('Banlic', 'banlic', 14.1892, 121.1536),
  ('Barandal', 'barandal', 14.1964, 121.1398),
  ('Batino', 'batino', 14.1918, 121.1462),
  ('Bubuyan', 'bubuyan', 14.1648, 121.1764),
  ('Bucal', 'bucal', 14.1786, 121.1882),
  ('Bunggo', 'bunggo', 14.1524, 121.1618),
  ('Burol', 'burol', 14.2012, 121.1814),
  ('Camaligan', 'camaligan', 14.1688, 121.1496),
  ('Canlubang', 'canlubang', 14.1988, 121.1482),
  ('Halang', 'halang', 14.2048, 121.1586),
  ('Hornalan', 'hornalan', 14.1762, 121.1428),
  ('Kay-Anlog', 'kay-anlog', 14.1614, 121.1326),
  ('La Mesa', 'la-mesa', 14.1866, 121.1694),
  ('Laguerta', 'laguerta', 14.1728, 121.1572),
  ('Lawa', 'lawa', 14.2224, 121.1612),
  ('Lecheria', 'lecheria', 14.2076, 121.1758),
  ('Lingga', 'lingga', 14.1934, 121.1786),
  ('Looc', 'looc', 14.2268, 121.1724),
  ('Mabato', 'mabato', 14.1582, 121.1846),
  ('Majada Labas', 'majada-labas', 14.1842, 121.1364),
  ('Makiling', 'makiling', 14.1468, 121.1942),
  ('Mapagong', 'mapagong', 14.2194, 121.1486),
  ('Masili', 'masili', 14.1884, 121.1628),
  ('Maunong', 'maunong', 14.1746, 121.1688),
  ('Mayapa', 'mayapa', 14.2114, 121.1452),
  ('Milagrosa', 'milagrosa', 14.1822, 121.1544),
  ('Paciano Rizal', 'paciano-rizal', 14.2168, 121.1696),
  ('Palingon', 'palingon', 14.1694, 121.1918),
  ('Palo-Alto', 'palo-alto', 14.2018, 121.1368),
  ('Pansol', 'pansol', 14.1832, 121.1814),
  ('Parian', 'parian', 14.2088, 121.1614),
  ('Prinza', 'prinza', 14.1946, 121.1712),
  ('Punta', 'punta', 14.2286, 121.1584),
  ('Puting Lupa', 'puting-lupa', 14.1566, 121.1472),
  ('Real', 'real', 14.2080, 121.1702),
  ('Saimsim', 'saimsim', 14.1628, 121.1394),
  ('Sampiruhan', 'sampiruhan', 14.2212, 121.1768),
  ('San Cristobal', 'san-cristobal', 14.1972, 121.1596),
  ('San Jose', 'san-jose', 14.2148, 121.1782),
  ('San Juan', 'san-juan', 14.2062, 121.1524),
  ('Sirang Lupa', 'sirang-lupa', 14.1916, 121.1418),
  ('Sucol', 'sucol', 14.1718, 121.1746),
  ('Turbina', 'turbina', 14.2036, 121.1688),
  ('Ulango', 'ulango', 14.1486, 121.1714),
  ('Uwisan', 'uwisan', 14.2242, 121.1846)
on conflict (slug) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() = 'admin';
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() in ('responder', 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  citizen_role_id uuid;
begin
  insert into public.users (id, email, phone)
  values (new.id, new.email, new.phone)
  on conflict (id) do update
    set email = excluded.email,
        phone = excluded.phone;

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
  )
  on conflict (id) do nothing;

  select id into citizen_role_id from public.roles where slug = 'citizen';
  if citizen_role_id is not null then
    insert into public.user_roles (user_id, role_id)
    values (new.id, citizen_role_id)
    on conflict (user_id, role_id) do nothing;
  end if;

  return new;
end;
$$;

alter table public.users enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;
alter table public.barangays enable row level security;

drop policy if exists "Users can view their own user row" on public.users;
create policy "Users can view their own user row"
on public.users
for select
using (id = auth.uid() or public.is_staff());

drop policy if exists "Users can update their own user row" on public.users;
create policy "Users can update their own user row"
on public.users
for update
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "Authenticated users can read roles" on public.roles;
create policy "Authenticated users can read roles"
on public.roles
for select
using (auth.uid() is not null);

drop policy if exists "Admins can manage roles" on public.roles;
create policy "Admins can manage roles"
on public.roles
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Users can view their role assignments" on public.user_roles;
create policy "Users can view their role assignments"
on public.user_roles
for select
using (user_id = auth.uid() or public.is_staff());

drop policy if exists "Admins can manage role assignments" on public.user_roles;
create policy "Admins can manage role assignments"
on public.user_roles
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Barangays are publicly readable" on public.barangays;
create policy "Barangays are publicly readable"
on public.barangays
for select
using (true);

drop policy if exists "Admins can manage barangays" on public.barangays;
create policy "Admins can manage barangays"
on public.barangays
for all
using (public.is_admin())
with check (public.is_admin());
