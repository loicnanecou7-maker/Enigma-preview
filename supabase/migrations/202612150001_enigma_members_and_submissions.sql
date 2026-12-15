-- ENIGMA: comptes, réponses privées et abonnements
-- À exécuter dans Supabase SQL Editor ou via supabase db push.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'member' check (role in ('member','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id text not null,
  challenge_title text not null,
  answer text not null check (char_length(answer) between 1 and 30000),
  attachment_names text[] not null default '{}',
  status text not null default 'new' check (status in ('new','reviewing','answered','archived')),
  admin_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists submissions_user_submitted_idx on public.submissions(user_id, submitted_at desc);
create index if not exists submissions_status_submitted_idx on public.submissions(status, submitted_at desc);

create table if not exists public.memberships (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'free' check (status in ('free','active','past_due','canceled','expired')),
  plan text,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create or replace function public.enigma_is_admin()
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

create or replace function public.enigma_create_profile()
returns trigger language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email,''),'@',1)))
  on conflict (id) do nothing;
  insert into public.memberships(user_id, status)
  values (new.id, 'free')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists enigma_on_auth_user_created on auth.users;
create trigger enigma_on_auth_user_created
after insert on auth.users
for each row execute function public.enigma_create_profile();

alter table public.profiles enable row level security;
alter table public.submissions enable row level security;
alter table public.memberships enable row level security;

revoke all on public.profiles, public.submissions, public.memberships from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert on public.submissions to authenticated;
grant select on public.memberships to authenticated;

drop policy if exists "profile self or admin read" on public.profiles;
create policy "profile self or admin read" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or (select public.enigma_is_admin()));

drop policy if exists "member submits as self" on public.submissions;
create policy "member submits as self" on public.submissions
for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "member reads own submissions admin reads all" on public.submissions;
create policy "member reads own submissions admin reads all" on public.submissions
for select to authenticated
using (user_id = (select auth.uid()) or (select public.enigma_is_admin()));

drop policy if exists "admin manages submissions" on public.submissions;
create policy "admin manages submissions" on public.submissions
for update to authenticated
using ((select public.enigma_is_admin()))
with check ((select public.enigma_is_admin()));

drop policy if exists "member reads own membership admin reads all" on public.memberships;
create policy "member reads own membership admin reads all" on public.memberships
for select to authenticated
using (user_id = (select auth.uid()) or (select public.enigma_is_admin()));

-- Aucun droit client d'écriture sur memberships : seul le serveur de paiement
-- (clé service_role conservée côté serveur) met à jour le statut après webhook Stripe.
