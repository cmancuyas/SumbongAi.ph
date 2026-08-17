-- Community marketplace: listings, seller verification, chat

alter table public.profiles
  add column if not exists seller_verified boolean not null default false;

do $$
begin
  create type public.market_kind as enum ('buy', 'sell', 'service');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.market_category as enum (
    'electronics',
    'vehicles',
    'properties',
    'services',
    'pets'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.market_listing_status as enum ('active', 'sold', 'closed');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.market_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users (id) on delete cascade,
  kind public.market_kind not null,
  category public.market_category not null,
  title text not null,
  description text not null default '',
  price_cents integer,
  location text not null default 'Calamba City',
  images text[] not null default '{}',
  status public.market_listing_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists market_listings_created_idx
  on public.market_listings (status, created_at desc);
create index if not exists market_listings_filter_idx
  on public.market_listings (kind, category, location);

drop trigger if exists market_listings_set_updated_at on public.market_listings;
create trigger market_listings_set_updated_at
before update on public.market_listings
for each row execute procedure public.set_updated_at();

alter table public.market_listings enable row level security;

create policy "Anyone can view marketplace listings"
on public.market_listings
for select
using (true);

create policy "Users can create their listings"
on public.market_listings
for insert
with check (seller_id = auth.uid());

create policy "Sellers can update their listings"
on public.market_listings
for update
using (seller_id = auth.uid())
with check (seller_id = auth.uid());

create table if not exists public.market_threads (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.market_listings (id) on delete cascade,
  buyer_id uuid not null references auth.users (id) on delete cascade,
  seller_id uuid not null references auth.users (id) on delete cascade,
  last_message text,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  unique (listing_id, buyer_id)
);

create index if not exists market_threads_actor_idx
  on public.market_threads (buyer_id, last_message_at desc);
create index if not exists market_threads_seller_idx
  on public.market_threads (seller_id, last_message_at desc);

alter table public.market_threads enable row level security;

create policy "Chat participants can view threads"
on public.market_threads
for select
using (buyer_id = auth.uid() or seller_id = auth.uid());

create policy "Buyers can open threads"
on public.market_threads
for insert
with check (buyer_id = auth.uid() and buyer_id <> seller_id);

create policy "Participants can update threads"
on public.market_threads
for update
using (buyer_id = auth.uid() or seller_id = auth.uid())
with check (buyer_id = auth.uid() or seller_id = auth.uid());

create table if not exists public.market_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.market_threads (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists market_messages_thread_idx
  on public.market_messages (thread_id, created_at);

alter table public.market_messages enable row level security;

create policy "Participants can view messages"
on public.market_messages
for select
using (
  exists (
    select 1 from public.market_threads t
    where t.id = thread_id
      and (t.buyer_id = auth.uid() or t.seller_id = auth.uid())
  )
);

create policy "Participants can send messages"
on public.market_messages
for insert
with check (
  sender_id = auth.uid()
  and exists (
    select 1 from public.market_threads t
    where t.id = thread_id
      and (t.buyer_id = auth.uid() or t.seller_id = auth.uid())
  )
);

insert into storage.buckets (id, name, public)
values ('marketplace', 'marketplace', true)
on conflict (id) do nothing;

drop policy if exists "Public can view marketplace images" on storage.objects;
create policy "Public can view marketplace images"
on storage.objects
for select
using (bucket_id = 'marketplace');

drop policy if exists "Users can upload marketplace images" on storage.objects;
create policy "Users can upload marketplace images"
on storage.objects
for insert
with check (
  bucket_id = 'marketplace'
  and auth.uid()::text = (storage.foldername(name))[1]
);

do $$
begin
  alter publication supabase_realtime add table public.market_messages;
exception
  when duplicate_object then null;
end $$;
