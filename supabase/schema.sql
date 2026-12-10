-- Carabuff family + social (F16, F19 co-op, G5). Run once in Supabase: SQL Editor > New query > paste > Run.
-- Also turn on: Authentication > Sign In / Providers > "Allow anonymous sign-ins".
-- Nobody signs up with email: each phone gets an anonymous account. Only weekly stats are shared, never workouts or health answers.

create table if not exists families (
  code text primary key,               -- 6-letter invite code
  name text not null,
  quest_goal int not null default 12,  -- family quest: moves this week
  created_at timestamptz default now()
);

create table if not exists members (
  id uuid primary key default auth.uid(),
  family_code text references families(code) on delete cascade,
  name text not null,
  gentle boolean default false,        -- gentle members are never ranked
  streak int default 0,
  level int default 1,
  week text,                           -- Monday ISO date of the stats below
  points int default 0,
  moves int default 0,                 -- days moved this week (counts toward the quest)
  face text,                           -- today's face-only check-in (emoji)
  face_date date,
  town jsonb,                          -- small snapshot to visit: { level, buildings: [...] }
  updated_at timestamptz default now()
);

create table if not exists cheers (
  id bigint generated always as identity primary key,
  family_code text references families(code) on delete cascade,
  from_id uuid default auth.uid(),
  to_id uuid not null,
  kind text check (kind in ('heart', 'nudge')),
  created_at timestamptz default now()
);

alter table families enable row level security;
alter table members enable row level security;
alter table cheers enable row level security;

create or replace function my_family() returns text language sql stable security definer set search_path = public
  as $$ select family_code from members where id = auth.uid() $$;

-- Families: anyone signed in can create one; you read only your own. Joining goes through join_family(code), so codes cannot be listed.
create policy fam_insert on families for insert to authenticated with check (true);
create policy fam_read on families for select to authenticated using (code = my_family());
create policy fam_update on families for update to authenticated using (code = my_family());

-- Members: you write only your own row; you read your family.
create policy mem_self on members for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy mem_family on members for select to authenticated using (family_code = my_family());

-- Cheers: send to your family; read the ones in your family.
create policy ch_send on cheers for insert to authenticated with check (from_id = auth.uid() and family_code = my_family());
create policy ch_read on cheers for select to authenticated using (family_code = my_family());

-- Join by exact code; returns the family name, or null if no such code.
create or replace function join_family(p_code text, p_name text, p_gentle boolean) returns text
language plpgsql security definer set search_path = public as $$
declare n text;
begin
  select name into n from families where code = upper(p_code);
  if n is null then return null; end if;
  insert into members (id, family_code, name, gentle) values (auth.uid(), upper(p_code), p_name, p_gentle)
    on conflict (id) do update set family_code = excluded.family_code, name = excluded.name, gentle = excluded.gentle;
  return n;
end $$;
grant execute on function join_family(text, text, boolean) to authenticated;
