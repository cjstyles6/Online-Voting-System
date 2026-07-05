grant insert on public.audit_logs to authenticated;

create policy "audit_logs_insert_admin"
on public.audit_logs
for insert
to authenticated
with check ((select private.current_user_is_admin()));
