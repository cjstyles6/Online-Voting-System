-- Auto-verify student accounts created through signup.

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

update public.student_verifications
set status = 'verified'::public.verification_status,
    verified_by = user_id,
    verified_at = coalesce(verified_at, now()),
    rejection_reason = null,
    updated_at = now()
where status = 'pending'::public.verification_status;

update public.profiles profile
set verification_status = 'verified'::public.verification_status,
    updated_at = now()
where exists (
  select 1
  from public.student_verifications verification
  where verification.user_id = profile.id
    and verification.status = 'verified'::public.verification_status
);
