drop policy if exists "candidates_insert_own_verified" on public.candidates;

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

drop policy if exists "candidates_update_own_approved_campaign" on public.candidates;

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
