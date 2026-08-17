-- Canonical marketplace items plus general-purpose chats and messages.

do $$
begin
  create type public.chat_kind as enum ('marketplace', 'incident', 'direct');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.marketplace_items (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.users (id) on delete cascade,
  barangay_id uuid references public.barangays (id) on delete set null,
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

create index if not exists marketplace_items_created_idx
  on public.marketplace_items (status, created_at desc);
create index if not exists marketplace_items_filter_idx
  on public.marketplace_items (kind, category, barangay_id);
create index if not exists marketplace_items_seller_idx
  on public.marketplace_items (seller_id, created_at desc);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  kind public.chat_kind not null default 'direct',
  marketplace_item_id uuid references public.marketplace_items (id) on delete cascade,
  incident_id uuid references public.incidents (id) on delete cascade,
  created_by uuid not null references public.users (id) on delete cascade,
  participant_id uuid not null references public.users (id) on delete cascade,
  last_message text,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  constraint chats_not_self check (created_by <> participant_id),
  constraint chats_context_check check (
    (kind = 'marketplace' and marketplace_item_id is not null)
    or (kind = 'incident' and incident_id is not null)
    or kind = 'direct'
  )
);

create unique index if not exists chats_marketplace_unique
  on public.chats (marketplace_item_id, created_by)
  where kind = 'marketplace' and marketplace_item_id is not null;

create unique index if not exists chats_incident_unique
  on public.chats (incident_id, created_by, participant_id)
  where kind = 'incident' and incident_id is not null;

create index if not exists chats_created_by_idx
  on public.chats (created_by, last_message_at desc);
create index if not exists chats_participant_idx
  on public.chats (participant_id, last_message_at desc);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats (id) on delete cascade,
  sender_id uuid not null references public.users (id) on delete cascade,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint messages_body_check check (char_length(btrim(body)) > 0)
);

create index if not exists messages_chat_idx
  on public.messages (chat_id, created_at);
create index if not exists messages_sender_idx
  on public.messages (sender_id, created_at desc);

drop trigger if exists marketplace_items_set_updated_at on public.marketplace_items;
create trigger marketplace_items_set_updated_at
before update on public.marketplace_items
for each row execute procedure public.set_updated_at();

create or replace function public.is_chat_participant(target_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.chats c
    where c.id = target_id
      and (c.created_by = auth.uid() or c.participant_id = auth.uid())
  );
$$;

create or replace function public.touch_chat_on_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.chats
  set
    last_message = new.body,
    last_message_at = new.created_at
  where id = new.chat_id;

  return new;
end;
$$;

drop trigger if exists messages_touch_chat on public.messages;
create trigger messages_touch_chat
after insert on public.messages
for each row execute procedure public.touch_chat_on_message();

create or replace function public.notify_marketplace_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  counterpart uuid;
begin
  select case
    when c.created_by = new.sender_id then c.participant_id
    else c.created_by
  end
  into counterpart
  from public.chats c
  where c.id = new.chat_id;

  if counterpart is not null then
    insert into public.notifications (
      recipient_id,
      kind,
      title,
      body
    )
    values (
      counterpart,
      'marketplace',
      'New marketplace message',
      left(new.body, 140)
    );
  end if;

  return new;
end;
$$;

drop trigger if exists messages_notify_counterpart on public.messages;
create trigger messages_notify_counterpart
after insert on public.messages
for each row execute procedure public.notify_marketplace_message();

alter table public.marketplace_items enable row level security;
alter table public.chats enable row level security;
alter table public.messages enable row level security;

drop policy if exists "Anyone can view marketplace items" on public.marketplace_items;
create policy "Anyone can view marketplace items"
on public.marketplace_items
for select
using (true);

drop policy if exists "Sellers can create marketplace items" on public.marketplace_items;
create policy "Sellers can create marketplace items"
on public.marketplace_items
for insert
with check (seller_id = auth.uid());

drop policy if exists "Sellers can update their marketplace items" on public.marketplace_items;
create policy "Sellers can update their marketplace items"
on public.marketplace_items
for update
using (seller_id = auth.uid() or public.is_admin())
with check (seller_id = auth.uid() or public.is_admin());

drop policy if exists "Sellers can delete their marketplace items" on public.marketplace_items;
create policy "Sellers can delete their marketplace items"
on public.marketplace_items
for delete
using (seller_id = auth.uid() or public.is_admin());

drop policy if exists "Chat participants can view chats" on public.chats;
create policy "Chat participants can view chats"
on public.chats
for select
using (created_by = auth.uid() or participant_id = auth.uid() or public.is_admin());

drop policy if exists "Users can open chats" on public.chats;
create policy "Users can open chats"
on public.chats
for insert
with check (created_by = auth.uid() and created_by <> participant_id);

drop policy if exists "Participants can update chats" on public.chats;
create policy "Participants can update chats"
on public.chats
for update
using (public.is_chat_participant(id))
with check (public.is_chat_participant(id));

drop policy if exists "Participants can view messages" on public.messages;
create policy "Participants can view messages"
on public.messages
for select
using (public.is_chat_participant(chat_id));

drop policy if exists "Participants can send messages" on public.messages;
create policy "Participants can send messages"
on public.messages
for insert
with check (
  sender_id = auth.uid()
  and public.is_chat_participant(chat_id)
);

drop policy if exists "Participants can mark messages read" on public.messages;
create policy "Participants can mark messages read"
on public.messages
for update
using (public.is_chat_participant(chat_id))
with check (public.is_chat_participant(chat_id));

alter table public.marketplace_items replica identity full;
alter table public.chats replica identity full;
alter table public.messages replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.marketplace_items;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.chats;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.messages;
exception
  when duplicate_object then null;
end $$;
