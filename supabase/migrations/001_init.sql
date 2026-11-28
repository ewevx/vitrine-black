-- =====================================================================
-- Circula — initial schema (Phase 1)
-- Pilot location: Feira da Aurora (Rua da Aurora, Recife-PE).
-- Run in the Supabase SQL Editor, or with `supabase db reset` locally.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------

-- Pilot locations (a fair or a neighborhood). The MVP has one row: Feira da Aurora.
create table public.neighborhoods (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,            -- used by /impacto/:local
  city text not null default 'Recife',
  lat double precision not null,
  lng double precision not null
);

-- Businesses (stalls). The seal belongs to the BUSINESS, never to a person profile.
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  neighborhood_id uuid not null references public.neighborhoods(id),
  name text not null,
  category text not null check (category in ('beleza','comida','moda','servicos','cultura','outros')),
  description text check (char_length(description) <= 280),
  services jsonb not null default '[]',     -- [{ "name": "...", "price": 0 }]
  opening_hours text,
  whatsapp text,
  photos text[] not null default '{}',      -- storage URLs
  lat double precision,
  lng double precision,
  seal_status text not null default 'pending' check (seal_status in ('pending','verified')),
  lgpd_consent_at timestamptz,              -- required to request the seal
  created_at timestamptz not null default now()
);

-- Community validation for the seal (2 endorsements from verified businesses => verified).
create table public.seal_endorsements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  endorser_business_id uuid not null references public.businesses(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (business_id, endorser_business_id),
  check (business_id <> endorser_business_id)
);

-- Check-ins (QR at the stall) — the only way to unlock a review.
-- checkin_date (Recife time) enforces one check-in per customer, per stall, per day.
create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  amount_brl numeric(10,2) not null check (amount_brl > 0 and amount_brl <= 5000),
  checkin_date date not null default (timezone('America/Recife', now()))::date,
  created_at timestamptz not null default now(),
  unique (user_id, business_id, checkin_date)
);

-- Reviews (only after a check-in; rating <= 2 waits for moderation).
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  checkin_id uuid not null unique references public.checkins(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 500),
  status text not null default 'published' check (status in ('published','pending_moderation','rejected')),
  created_at timestamptz not null default now()
);

-- Monthly challenge.
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  month date not null,                  -- first day of the month
  required_distinct_businesses int not null default 3 check (required_distinct_businesses > 0),
  cashback_brl numeric(10,2) not null default 15,
  sponsor_name text                     -- fictional sponsor in the demo
);

-- Simulated wallet (NO real money in the MVP). One reward per user per challenge.
create table public.wallet_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  amount_brl numeric(10,2) not null,
  created_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);

create index businesses_neighborhood_idx on public.businesses (neighborhood_id);
create index checkins_business_idx on public.checkins (business_id);
create index checkins_user_month_idx on public.checkins (user_id, checkin_date);

-- ---------------------------------------------------------------------
-- Impact view used by the live counter (Tela 6).
-- Runs with the view owner's rights, so it exposes only aggregates,
-- never individual check-ins.
-- ---------------------------------------------------------------------
create view public.neighborhood_impact as
select n.id   as neighborhood_id,
       n.name,
       n.slug,
       date_trunc('month', c.checkin_date)::date as month,
       sum(c.amount_brl)                        as total_brl,
       count(distinct c.user_id)                as unique_customers,
       count(distinct c.business_id)            as active_businesses
from public.checkins c
join public.businesses b on b.id = c.business_id
join public.neighborhoods n on n.id = b.neighborhood_id
group by n.id, n.name, n.slug, date_trunc('month', c.checkin_date);

-- ---------------------------------------------------------------------
-- Business rules (triggers)
-- ---------------------------------------------------------------------

-- Seal: verified when consent exists AND >= 2 endorsements from verified businesses.
create or replace function public.refresh_seal_status(p_business_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_endorsements int;
begin
  select count(*) into v_endorsements
  from seal_endorsements e
  join businesses eb on eb.id = e.endorser_business_id and eb.seal_status = 'verified'
  where e.business_id = p_business_id;

  update businesses
  set seal_status = case
        when lgpd_consent_at is not null and v_endorsements >= 2 then 'verified'
        else 'pending'
      end
  where id = p_business_id;
end;
$$;

create or replace function public.on_endorsement_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform refresh_seal_status(coalesce(new.business_id, old.business_id));
  return null;
end;
$$;

create trigger seal_endorsements_refresh
after insert or delete on public.seal_endorsements
for each row execute function public.on_endorsement_change();

-- Giving or withdrawing consent recomputes the seal immediately (LGPD).
create or replace function public.on_consent_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform refresh_seal_status(new.id);
  return null;
end;
$$;

create trigger businesses_consent_refresh
after update of lgpd_consent_at on public.businesses
for each row execute function public.on_consent_change();

-- Owners cannot self-verify: seal_status only changes through refresh_seal_status().
create or replace function public.protect_seal_status()
returns trigger
language plpgsql
as $$
begin
  if new.seal_status is distinct from old.seal_status
     and current_user in ('anon', 'authenticated')
     and new.seal_status = 'verified' then
    raise exception 'seal_status is managed by community endorsements';
  end if;
  return new;
end;
$$;

create trigger businesses_protect_seal
before update of seal_status on public.businesses
for each row execute function public.protect_seal_status();

-- Reviews: low ratings go to moderation before publishing.
create or replace function public.on_review_insert()
returns trigger
language plpgsql
as $$
begin
  if new.rating <= 2 then
    new.status := 'pending_moderation';
  else
    new.status := 'published';
  end if;
  return new;
end;
$$;

create trigger reviews_moderation
before insert on public.reviews
for each row execute function public.on_review_insert();

-- Check-ins from the app always use "today" (Recife time): no backdating to dodge the one-per-day rule.
create or replace function public.on_checkin_date()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.checkin_date := (timezone('America/Recife', now()))::date;
    new.created_at := now();
  end if;
  return new;
end;
$$;

create trigger checkins_force_today
before insert on public.checkins
for each row execute function public.on_checkin_date();

-- Challenge: N distinct stalls in the month => one simulated cashback entry.
create or replace function public.on_checkin_reward()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_challenge challenges%rowtype;
  v_distinct int;
begin
  select * into v_challenge
  from challenges
  where month = date_trunc('month', new.checkin_date)::date
  order by required_distinct_businesses
  limit 1;

  if not found then
    return null;
  end if;

  select count(distinct business_id) into v_distinct
  from checkins
  where user_id = new.user_id
    and date_trunc('month', checkin_date) = date_trunc('month', new.checkin_date);

  if v_distinct >= v_challenge.required_distinct_businesses then
    insert into wallet_entries (user_id, challenge_id, amount_brl)
    values (new.user_id, v_challenge.id, v_challenge.cashback_brl)
    on conflict (user_id, challenge_id) do nothing;
  end if;

  return null;
end;
$$;

create trigger checkins_reward
after insert on public.checkins
for each row execute function public.on_checkin_reward();

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.neighborhoods     enable row level security;
alter table public.businesses        enable row level security;
alter table public.seal_endorsements enable row level security;
alter table public.checkins          enable row level security;
alter table public.reviews           enable row level security;
alter table public.challenges        enable row level security;
alter table public.wallet_entries    enable row level security;

-- Neighborhoods & challenges: public read.
create policy "neighborhoods are public" on public.neighborhoods
  for select using (true);

create policy "challenges are public" on public.challenges
  for select using (true);

-- Businesses: public sees verified ones; owners see and manage their own.
create policy "verified businesses are public" on public.businesses
  for select using (seal_status = 'verified' or owner_id = auth.uid());

create policy "owners create their business" on public.businesses
  for insert to authenticated with check (owner_id = auth.uid());

create policy "owners update their business" on public.businesses
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "owners delete their business" on public.businesses
  for delete to authenticated using (owner_id = auth.uid());

-- Endorsements: public read; only the owner of the endorsing business can endorse.
create policy "endorsements are public" on public.seal_endorsements
  for select using (true);

create policy "owners endorse with their verified business" on public.seal_endorsements
  for insert to authenticated with check (
    exists (
      select 1 from public.businesses b
      where b.id = endorser_business_id
        and b.owner_id = auth.uid()
        and b.seal_status = 'verified'
    )
  );

-- Check-ins: customers see their own; owners see check-ins at their stalls.
create policy "customers see own checkins" on public.checkins
  for select to authenticated using (
    user_id = auth.uid()
    or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid())
  );

create policy "customers create own checkins" on public.checkins
  for insert to authenticated with check (user_id = auth.uid());

-- Reviews: published ones are public; authors see their own.
create policy "published reviews are public" on public.reviews
  for select using (
    status = 'published'
    or exists (select 1 from public.checkins c where c.id = checkin_id and c.user_id = auth.uid())
  );

create policy "customers review their own checkin" on public.reviews
  for insert to authenticated with check (
    exists (select 1 from public.checkins c where c.id = checkin_id and c.user_id = auth.uid())
  );

-- Wallet: users see only their own entries (writes happen via trigger only).
create policy "users see own wallet" on public.wallet_entries
  for select to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Grants (Supabase roles)
-- ---------------------------------------------------------------------
grant select on public.neighborhood_impact to anon, authenticated;

-- ---------------------------------------------------------------------
-- Realtime + Storage (only when running on Supabase)
-- ---------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.checkins;
  end if;
end;
$$;

do $$
begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public)
    values ('photos', 'photos', true)
    on conflict (id) do nothing;

    -- Anyone can view stall photos; signed-in owners upload into their own folder (<user_id>/...).
    execute $p$
      create policy "stall photos are public" on storage.objects
        for select using (bucket_id = 'photos')
    $p$;
    execute $p$
      create policy "owners upload stall photos" on storage.objects
        for insert to authenticated
        with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text)
    $p$;
  end if;
end;
$$;
