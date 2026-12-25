create table public.beacon_saves (
 id uuid primary key references auth.users on delete cascade,
 revision uuid not null,
 payload jsonb not null check (payload->>'revision'=revision::text)
);
alter table public.beacon_saves enable row level security;
revoke all on public.beacon_saves from anon, authenticated;
grant select, insert, update on public.beacon_saves to authenticated;
create policy own_save on public.beacon_saves for all to authenticated
 using ((select auth.uid())=id) with check ((select auth.uid())=id);
