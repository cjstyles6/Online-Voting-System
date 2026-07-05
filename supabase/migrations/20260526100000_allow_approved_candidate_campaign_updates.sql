create policy "candidates_update_own_approved_campaign"
on public.candidates
for update
to authenticated
using (user_id = (select auth.uid()) and status = 'approved')
with check (user_id = (select auth.uid()) and status = 'approved');
