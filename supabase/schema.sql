-- Online Voting System Supabase schema
-- Source of truth for database architecture. Apply through a Supabase migration
-- when your local or remote Supabase project is ready.

create schema if not exists private;

create extension if not exists pgcrypto;
create extension if not exists citext;

create type public.app_role as enum ('admin', 'student', 'candidate');
create type public.verification_status as enum ('pending', 'verified', 'rejected', 'suspended');
create type public.election_status as enum ('draft', 'scheduled', 'active', 'paused', 'completed', 'archived', 'cancelled');
create type public.election_event_type as enum ('nomination', 'campaign', 'voting', 'results', 'custom');
create type public.candidate_status as enum ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'withdrawn');
create type public.audit_action as enum (
  'auth.profile_created',
  'role.assigned',
  'student.verified',
  'student.rejected',
  'election.created',
  'election.updated',
  'election.status_changed',
  'position.created',
  'candidate.submitted',
  'candidate.approved',
  'candidate.rejected',
  'vote.cast',
  'results.generated',
  'results.published',
  'settings.updated'
);
create type public.setting_scope as enum ('system', 'election');

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email citext not null unique,
  first_name text,
  last_name text,
  phone text,
  avatar_path text,
  primary_role public.app_role not null default 'student',
  verification_status public.verification_status not null default 'pending',
  is_active boolean not null default true,
  last_seen_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_email_not_blank check (length(trim(email::text)) > 0)
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  is_active boolean not null default true,
  assigned_by uuid references public.profiles(id) on delete set null,
  assigned_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint user_roles_revocation_consistency check (
    (is_active and revoked_at is null) or (not is_active)
  ),
  unique (user_id, role)
);

create table public.admin_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  title text,
  permissions jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.student_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  student_number text not null unique,
  faculty text,
  department text,
  level text,
  academic_session text,
  status public.verification_status not null default 'pending',
  documents jsonb not null default '{}'::jsonb,
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint student_number_not_blank check (length(trim(student_number)) > 0),
  constraint student_verification_resolution check (
    (status = 'verified' and verified_by is not null and verified_at is not null)
    or status <> 'verified'
  )
);

create table public.elections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  academic_session text,
  status public.election_status not null default 'draft',
  nomination_starts_at timestamptz,
  nomination_ends_at timestamptz,
  campaign_starts_at timestamptz,
  campaign_ends_at timestamptz,
  voting_starts_at timestamptz not null,
  voting_ends_at timestamptz not null,
  results_published_at timestamptz,
  timezone text not null default 'Africa/Lagos',
  rules jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint elections_title_not_blank check (length(trim(title)) > 0),
  constraint elections_slug_not_blank check (length(trim(slug)) > 0),
  constraint elections_voting_period_valid check (voting_starts_at < voting_ends_at),
  constraint elections_nomination_period_valid check (
    nomination_starts_at is null
    or nomination_ends_at is null
    or nomination_starts_at < nomination_ends_at
  ),
  constraint elections_campaign_period_valid check (
    campaign_starts_at is null
    or campaign_ends_at is null
    or campaign_starts_at < campaign_ends_at
  )
);

create table public.election_timeline_events (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  event_type public.election_event_type not null,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint timeline_title_not_blank check (length(trim(title)) > 0),
  constraint timeline_period_valid check (ends_at is null or starts_at < ends_at)
);

create table public.positions (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  title text not null,
  slug text not null,
  description text,
  display_order integer not null default 0,
  seats_count integer not null default 1,
  max_candidates integer,
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint positions_title_not_blank check (length(trim(title)) > 0),
  constraint positions_slug_not_blank check (length(trim(slug)) > 0),
  constraint positions_seats_positive check (seats_count > 0),
  constraint positions_max_candidates_positive check (max_candidates is null or max_candidates > 0),
  unique (election_id, slug),
  unique (id, election_id)
);

create table public.candidates (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  position_id uuid not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  display_name text not null,
  slogan text,
  bio text,
  manifesto text,
  image_path text,
  campaign_links jsonb not null default '{}'::jsonb,
  status public.candidate_status not null default 'draft',
  submitted_at timestamptz,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  rejection_reason text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint candidates_display_name_not_blank check (length(trim(display_name)) > 0),
  constraint candidates_position_election_fk
    foreign key (position_id, election_id)
    references public.positions(id, election_id)
    on delete cascade,
  constraint candidates_approval_consistency check (
    (status = 'approved' and approved_by is not null and approved_at is not null)
    or status <> 'approved'
  ),
  unique (election_id, user_id),
  unique (id, election_id, position_id)
);

create table public.votes (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete restrict,
  position_id uuid not null,
  candidate_id uuid not null,
  voter_id uuid not null references public.profiles(id) on delete restrict,
  cast_at timestamptz not null default now(),
  receipt_hash text not null unique,
  ip_hash text,
  user_agent_hash text,
  metadata jsonb not null default '{}'::jsonb,
  constraint votes_position_election_fk
    foreign key (position_id, election_id)
    references public.positions(id, election_id)
    on delete restrict,
  constraint votes_candidate_position_election_fk
    foreign key (candidate_id, election_id, position_id)
    references public.candidates(id, election_id, position_id)
    on delete restrict,
  constraint votes_receipt_hash_not_blank check (length(trim(receipt_hash)) > 0),
  unique (voter_id, election_id, position_id)
);

create table public.result_snapshots (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  generated_by uuid references public.profiles(id) on delete set null,
  generated_at timestamptz not null default now(),
  is_published boolean not null default false,
  published_at timestamptz,
  total_votes integer not null default 0,
  statistics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint result_snapshots_publish_consistency check (
    (is_published and published_at is not null) or (not is_published)
  )
);

create table public.result_candidate_totals (
  id uuid primary key default gen_random_uuid(),
  snapshot_id uuid not null references public.result_snapshots(id) on delete cascade,
  election_id uuid not null references public.elections(id) on delete cascade,
  position_id uuid not null,
  candidate_id uuid not null,
  total_votes integer not null default 0,
  rank integer,
  vote_percentage numeric(6, 3),
  created_at timestamptz not null default now(),
  constraint result_totals_vote_count_non_negative check (total_votes >= 0),
  constraint result_totals_percentage_valid check (
    vote_percentage is null or (vote_percentage >= 0 and vote_percentage <= 100)
  ),
  constraint result_totals_position_election_fk
    foreign key (position_id, election_id)
    references public.positions(id, election_id)
    on delete cascade,
  constraint result_totals_candidate_fk
    foreign key (candidate_id, election_id, position_id)
    references public.candidates(id, election_id, position_id)
    on delete cascade,
  unique (snapshot_id, candidate_id)
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action public.audit_action not null,
  entity_type text not null,
  entity_id uuid,
  election_id uuid references public.elections(id) on delete set null,
  before_data jsonb,
  after_data jsonb,
  metadata jsonb not null default '{}'::jsonb,
  ip_hash text,
  user_agent_hash text,
  created_at timestamptz not null default now(),
  constraint audit_entity_type_not_blank check (length(trim(entity_type)) > 0)
);

create table public.system_settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default false,
  description text,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint system_settings_key_not_blank check (length(trim(key)) > 0)
);

create table public.election_settings (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  key text not null,
  value jsonb not null,
  description text,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint election_settings_key_not_blank check (length(trim(key)) > 0),
  unique (election_id, key)
);

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  election_id uuid references public.elections(id) on delete set null,
  event_name text not null,
  entity_type text,
  entity_id uuid,
  properties jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  constraint analytics_event_name_not_blank check (length(trim(event_name)) > 0)
);

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  role_text text;
  selected_role public.app_role;
  full_name text;
  first_name_value text;
  last_name_value text;
begin
  role_text = new.raw_app_meta_data ->> 'role';
  full_name = coalesce(new.raw_user_meta_data ->> 'full_name', '');
  first_name_value = nullif(coalesce(new.raw_user_meta_data ->> 'first_name', split_part(full_name, ' ', 1)), '');
  last_name_value = nullif(coalesce(new.raw_user_meta_data ->> 'last_name', trim(substr(full_name, length(split_part(full_name, ' ', 1)) + 1))), '');

  selected_role = case
    when role_text in ('admin', 'student', 'candidate') then role_text::public.app_role
    else 'student'::public.app_role
  end;

  insert into public.profiles (id, email, first_name, last_name, primary_role)
  values (new.id, new.email, first_name_value, last_name_value, selected_role)
  on conflict (id) do update
  set email = excluded.email,
      first_name = coalesce(public.profiles.first_name, excluded.first_name),
      last_name = coalesce(public.profiles.last_name, excluded.last_name),
      updated_at = now();

  insert into public.user_roles (user_id, role)
  values (new.id, selected_role)
  on conflict (user_id, role) do update
  set is_active = true,
      revoked_at = null;

	  if selected_role = 'student'::public.app_role
	    and nullif(new.raw_user_meta_data ->> 'matric_number', '') is not null
	  then
	    insert into public.student_verifications (
	      user_id,
	      student_number,
	      department,
	      level,
	      status,
	      verified_by,
	      verified_at
	    )
	    values (
	      new.id,
	      new.raw_user_meta_data ->> 'matric_number',
	      new.raw_user_meta_data ->> 'department',
	      new.raw_user_meta_data ->> 'level',
	      'verified',
	      new.id,
	      now()
	    )
	    on conflict (user_id) do update
	    set student_number = excluded.student_number,
	        department = excluded.department,
	        level = excluded.level,
	        status = 'verified'::public.verification_status,
	        verified_by = excluded.verified_by,
	        verified_at = coalesce(public.student_verifications.verified_at, excluded.verified_at),
	        rejection_reason = null,
	        updated_at = now();

	    update public.profiles
	    set verification_status = 'verified'::public.verification_status,
	        updated_at = now()
	    where id = new.id;
	  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, after_data)
  values (
    new.id,
    'auth.profile_created',
    'profile',
    new.id,
    jsonb_build_object('role', selected_role)
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_auth_user();

create or replace function private.current_user_has_role(required_role public.app_role)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = required_role
      and ur.is_active = true
  );
$$;

create or replace function private.current_user_is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select private.current_user_has_role('admin'::public.app_role);
$$;

create or replace function public.admin_exists()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where role = 'admin'::public.app_role
      and is_active = true
  );
$$;

create or replace function public.resolve_login_email_by_matric(p_matric_number text)
returns text
language sql
security definer
stable
set search_path = ''
as $$
  select p.email::text
  from public.student_verifications sv
  join public.profiles p on p.id = sv.user_id
  where lower(trim(sv.student_number)) = lower(trim(p_matric_number))
    and p.is_active = true
  limit 1;
$$;

create or replace function public.bootstrap_first_admin(
  p_user_id uuid,
  p_full_name text,
  p_admin_title text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  first_name_value text;
  last_name_value text;
begin
  perform pg_advisory_xact_lock(hashtext('online_voting_first_admin_bootstrap'));

  if p_user_id <> (select auth.uid()) then
    raise exception 'You can only bootstrap the currently authenticated user';
  end if;

  if public.admin_exists() then
    raise exception 'Admin setup has been disabled';
  end if;

  first_name_value = nullif(split_part(trim(p_full_name), ' ', 1), '');
  last_name_value = nullif(trim(substr(trim(p_full_name), length(split_part(trim(p_full_name), ' ', 1)) + 1)), '');

  update public.profiles
  set primary_role = 'admin'::public.app_role,
      first_name = coalesce(first_name_value, first_name),
      last_name = coalesce(last_name_value, last_name),
      verification_status = 'verified'::public.verification_status,
      updated_at = now()
  where id = p_user_id;

  update public.user_roles
  set is_active = false,
      revoked_at = now()
  where user_id = p_user_id
    and role = 'student'::public.app_role;

  insert into public.user_roles (user_id, role, is_active)
  values (p_user_id, 'admin'::public.app_role, true)
  on conflict (user_id, role) do update
  set is_active = true,
      revoked_at = null;

  insert into public.admin_profiles (user_id, title)
  values (p_user_id, p_admin_title)
  on conflict (user_id) do update
  set title = excluded.title,
      updated_at = now();

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, after_data)
  values (
    p_user_id,
    'role.assigned',
    'admin_profile',
    p_user_id,
    jsonb_build_object('title', p_admin_title, 'bootstrap', true)
  );
end;
$$;

create or replace function private.can_cast_vote(
  p_election_id uuid,
  p_position_id uuid,
  p_candidate_id uuid,
  p_voter_id uuid
)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select
    p_voter_id = (select auth.uid())
    and exists (
      select 1
      from public.profiles p
      join public.student_verifications sv on sv.user_id = p.id
      where p.id = p_voter_id
        and p.is_active = true
        and sv.status = 'verified'
    )
    and exists (
      select 1
      from public.user_roles ur
      where ur.user_id = p_voter_id
        and ur.is_active = true
        and ur.role in ('student'::public.app_role, 'candidate'::public.app_role)
    )
    and exists (
      select 1
      from public.elections e
      where e.id = p_election_id
        and e.status = 'active'
        and now() >= e.voting_starts_at
        and now() <= e.voting_ends_at
    )
    and exists (
      select 1
      from public.positions pos
      where pos.id = p_position_id
        and pos.election_id = p_election_id
        and pos.is_active = true
    )
    and exists (
      select 1
      from public.candidates c
      where c.id = p_candidate_id
        and c.election_id = p_election_id
        and c.position_id = p_position_id
        and c.status = 'approved'
    );
$$;

create or replace function private.prevent_vote_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Votes are immutable after casting';
end;
$$;

create or replace function private.log_vote_cast()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.audit_logs (
    actor_id,
    action,
    entity_type,
    entity_id,
    election_id,
    after_data,
    ip_hash,
    user_agent_hash
  )
  values (
    new.voter_id,
    'vote.cast',
    'vote',
    new.id,
    new.election_id,
    jsonb_build_object(
      'position_id', new.position_id,
      'candidate_id', new.candidate_id,
      'cast_at', new.cast_at
    ),
    new.ip_hash,
    new.user_agent_hash
  );

  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

create trigger admin_profiles_set_updated_at
before update on public.admin_profiles
for each row execute function private.set_updated_at();

create trigger student_verifications_set_updated_at
before update on public.student_verifications
for each row execute function private.set_updated_at();

create trigger elections_set_updated_at
before update on public.elections
for each row execute function private.set_updated_at();

create trigger election_timeline_events_set_updated_at
before update on public.election_timeline_events
for each row execute function private.set_updated_at();

create trigger positions_set_updated_at
before update on public.positions
for each row execute function private.set_updated_at();

create trigger candidates_set_updated_at
before update on public.candidates
for each row execute function private.set_updated_at();

create trigger system_settings_set_updated_at
before update on public.system_settings
for each row execute function private.set_updated_at();

create trigger election_settings_set_updated_at
before update on public.election_settings
for each row execute function private.set_updated_at();

create trigger votes_are_immutable
before update or delete on public.votes
for each row execute function private.prevent_vote_changes();

create trigger votes_after_insert_audit
after insert on public.votes
for each row execute function private.log_vote_cast();

create index profiles_primary_role_idx on public.profiles(primary_role);
create index profiles_verification_status_idx on public.profiles(verification_status);
create index user_roles_user_id_idx on public.user_roles(user_id) where is_active = true;
create index user_roles_role_idx on public.user_roles(role) where is_active = true;
create index student_verifications_status_idx on public.student_verifications(status);
create index elections_status_idx on public.elections(status);
create index elections_voting_period_idx on public.elections(voting_starts_at, voting_ends_at);
create index election_timeline_events_election_idx on public.election_timeline_events(election_id, starts_at);
create index positions_election_order_idx on public.positions(election_id, display_order);
create index candidates_election_position_status_idx on public.candidates(election_id, position_id, status);
create index candidates_user_idx on public.candidates(user_id);
create index votes_election_position_idx on public.votes(election_id, position_id);
create index votes_candidate_idx on public.votes(candidate_id);
create index votes_voter_idx on public.votes(voter_id);
create index votes_cast_at_brin_idx on public.votes using brin(cast_at);
create index result_snapshots_election_idx on public.result_snapshots(election_id, is_published);
create index result_candidate_totals_position_idx on public.result_candidate_totals(election_id, position_id);
create index audit_logs_actor_idx on public.audit_logs(actor_id, created_at desc);
create index audit_logs_election_idx on public.audit_logs(election_id, created_at desc);
create index audit_logs_action_idx on public.audit_logs(action, created_at desc);
create index audit_logs_created_at_brin_idx on public.audit_logs using brin(created_at);
create index analytics_events_event_idx on public.analytics_events(event_name, occurred_at desc);
create index analytics_events_election_idx on public.analytics_events(election_id, occurred_at desc);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.student_verifications enable row level security;
alter table public.elections enable row level security;
alter table public.election_timeline_events enable row level security;
alter table public.positions enable row level security;
alter table public.candidates enable row level security;
alter table public.votes enable row level security;
alter table public.result_snapshots enable row level security;
alter table public.result_candidate_totals enable row level security;
alter table public.audit_logs enable row level security;
alter table public.system_settings enable row level security;
alter table public.election_settings enable row level security;
alter table public.analytics_events enable row level security;

grant usage on schema public to anon, authenticated;
grant usage on schema private to authenticated;

grant select on public.profiles to authenticated;
grant update (first_name, last_name, phone, avatar_path, last_seen_at, metadata) on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select on public.admin_profiles to authenticated;
grant select, insert, update on public.student_verifications to authenticated;
grant select, insert, update, delete on public.elections to authenticated;
grant select, insert, update, delete on public.election_timeline_events to authenticated;
grant select, insert, update, delete on public.positions to authenticated;
grant select, insert, update on public.candidates to authenticated;
grant select, insert on public.votes to authenticated;
grant select, insert, update on public.result_snapshots to authenticated;
grant select, insert, update on public.result_candidate_totals to authenticated;
grant select, insert on public.audit_logs to authenticated;
grant select, insert, update on public.system_settings to authenticated;
grant select, insert, update, delete on public.election_settings to authenticated;
grant insert on public.analytics_events to authenticated;

grant execute on function private.current_user_has_role(public.app_role) to authenticated;
grant execute on function private.current_user_is_admin() to authenticated;
grant execute on function private.can_cast_vote(uuid, uuid, uuid, uuid) to authenticated;
grant execute on function public.admin_exists() to anon, authenticated;
grant execute on function public.resolve_login_email_by_matric(text) to anon, authenticated;
grant execute on function public.bootstrap_first_admin(uuid, text, text) to authenticated;

create policy "profiles_select_own_or_admin"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id or (select private.current_user_is_admin()));

create policy "profiles_update_own_basic_fields"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "user_roles_select_own_or_admin"
on public.user_roles
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.current_user_is_admin()));

create policy "admin_profiles_select_admins"
on public.admin_profiles
for select
to authenticated
using ((select private.current_user_is_admin()));

create policy "student_verifications_select_own_or_admin"
on public.student_verifications
for select
to authenticated
using (user_id = (select auth.uid()) or (select private.current_user_is_admin()));

create policy "student_verifications_insert_own"
on public.student_verifications
for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "student_verifications_update_admin"
on public.student_verifications
for update
to authenticated
using ((select private.current_user_is_admin()))
with check ((select private.current_user_is_admin()));

create policy "elections_select_visible"
on public.elections
for select
to authenticated
using (status <> 'draft' or (select private.current_user_is_admin()));

create policy "elections_admin_all"
on public.elections
for all
to authenticated
using ((select private.current_user_is_admin()))
with check ((select private.current_user_is_admin()));

create policy "timeline_select_visible"
on public.election_timeline_events
for select
to authenticated
using (
  (select private.current_user_is_admin())
  or exists (
    select 1 from public.elections e
    where e.id = election_id and e.status <> 'draft'
  )
);

create policy "timeline_admin_all"
on public.election_timeline_events
for all
to authenticated
using ((select private.current_user_is_admin()))
with check ((select private.current_user_is_admin()));

create policy "positions_select_visible"
on public.positions
for select
to authenticated
using (
  (select private.current_user_is_admin())
  or exists (
    select 1 from public.elections e
    where e.id = election_id and e.status <> 'draft'
  )
);

create policy "positions_admin_all"
on public.positions
for all
to authenticated
using ((select private.current_user_is_admin()))
with check ((select private.current_user_is_admin()));

create policy "candidates_select_visible_or_own"
on public.candidates
for select
to authenticated
using (
  status = 'approved'
  or user_id = (select auth.uid())
  or (select private.current_user_is_admin())
);

create policy "candidates_insert_own_verified"
on public.candidates
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.student_verifications sv
    where sv.user_id = (select auth.uid())
      and sv.status = 'verified'
  )
  and exists (
    select 1 from public.elections e
    where e.id = election_id
      and e.status in ('scheduled', 'active')
      and e.nomination_starts_at <= now()
      and e.nomination_ends_at >= now()
  )
);

create policy "candidates_update_own_before_approval_or_admin"
on public.candidates
for update
to authenticated
using (
  (user_id = (select auth.uid()) and status in ('draft', 'submitted', 'rejected'))
  or (select private.current_user_is_admin())
)
with check (
  (user_id = (select auth.uid()) and status in ('draft', 'submitted', 'rejected', 'withdrawn'))
  or (select private.current_user_is_admin())
);

create policy "candidates_update_own_approved_campaign"
on public.candidates
for update
to authenticated
using (
  user_id = (select auth.uid())
  and status = 'approved'
  and exists (
    select 1 from public.elections e
    where e.id = election_id
      and e.campaign_starts_at <= now()
      and e.campaign_ends_at >= now()
  )
)
with check (
  user_id = (select auth.uid())
  and status = 'approved'
  and exists (
    select 1 from public.elections e
    where e.id = election_id
      and e.campaign_starts_at <= now()
      and e.campaign_ends_at >= now()
  )
);

create policy "votes_select_own_or_admin"
on public.votes
for select
to authenticated
using (voter_id = (select auth.uid()) or (select private.current_user_is_admin()));

create policy "votes_insert_verified_voter"
on public.votes
for insert
to authenticated
with check (
  voter_id = (select auth.uid())
  and (select private.can_cast_vote(election_id, position_id, candidate_id, voter_id))
);

create policy "result_snapshots_select_published_or_admin"
on public.result_snapshots
for select
to authenticated
using (is_published or (select private.current_user_is_admin()));

create policy "result_snapshots_admin_all"
on public.result_snapshots
for all
to authenticated
using ((select private.current_user_is_admin()))
with check ((select private.current_user_is_admin()));

create policy "result_totals_select_published_or_admin"
on public.result_candidate_totals
for select
to authenticated
using (
  (select private.current_user_is_admin())
  or exists (
    select 1 from public.result_snapshots rs
    where rs.id = snapshot_id and rs.is_published
  )
);

create policy "result_totals_admin_all"
on public.result_candidate_totals
for all
to authenticated
using ((select private.current_user_is_admin()))
with check ((select private.current_user_is_admin()));

create policy "audit_logs_select_admin"
on public.audit_logs
for select
to authenticated
using ((select private.current_user_is_admin()));

create policy "audit_logs_insert_admin"
on public.audit_logs
for insert
to authenticated
with check ((select private.current_user_is_admin()));

create policy "system_settings_select_public_or_admin"
on public.system_settings
for select
to authenticated
using (is_public or (select private.current_user_is_admin()));

create policy "system_settings_admin_all"
on public.system_settings
for all
to authenticated
using ((select private.current_user_is_admin()))
with check ((select private.current_user_is_admin()));

create policy "election_settings_select_visible"
on public.election_settings
for select
to authenticated
using (
  (select private.current_user_is_admin())
  or exists (
    select 1 from public.elections e
    where e.id = election_id and e.status <> 'draft'
  )
);

create policy "election_settings_admin_all"
on public.election_settings
for all
to authenticated
using ((select private.current_user_is_admin()))
with check ((select private.current_user_is_admin()));

create policy "analytics_events_insert_own"
on public.analytics_events
for insert
to authenticated
with check (user_id is null or user_id = (select auth.uid()));

comment on table public.votes is
  'Immutable vote ledger. unique(voter_id, election_id, position_id) enforces one voter per position per election.';

comment on table public.result_snapshots is
  'Prepared result aggregation snapshots. Generate from votes after or during an authorized tally workflow.';

comment on table public.analytics_events is
  'Low-risk event stream for future analytics and AI features. Do not store raw ballots or sensitive secrets here.';

comment on function public.resolve_login_email_by_matric(text) is
  'Resolves a student matric number to an email address for Supabase Auth login. Use with generic client errors to avoid account enumeration.';
