-- Publish announcement + status timeline tables and keep old/new rows on updates.

do $$
begin
  alter publication supabase_realtime add table public.announcements;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.sos_status_events;
exception
  when duplicate_object then null;
end $$;

alter table public.sos_incidents replica identity full;
alter table public.announcements replica identity full;
alter table public.sos_status_events replica identity full;
