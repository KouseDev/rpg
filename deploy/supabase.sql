-- Aetherion private persistence. The game's Node server is the only API client.
create table if not exists public.aetherion_save (
  id smallint primary key check (id = 1),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  revision uuid not null default gen_random_uuid(),
  updated_at timestamptz not null default now()
);
alter table public.aetherion_save enable row level security;
revoke all on table public.aetherion_save from public, anon, authenticated;
grant select, update on table public.aetherion_save to service_role;
insert into public.aetherion_save (id) values (1) on conflict (id) do nothing;
