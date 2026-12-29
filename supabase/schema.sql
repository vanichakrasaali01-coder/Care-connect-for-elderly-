create extension if not exists pgcrypto;

create type public.app_role as enum ('elderly', 'volunteer', 'family', 'admin');
create type public.request_status as enum ('Pending', 'Volunteer Assigned', 'Accepted', 'In Progress', 'Completed', 'Cancelled');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.app_role not null,
  phone text,
  email text,
  created_at timestamptz not null default now()
);

create table public.elderly_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  age integer check (age between 50 and 120),
  address text,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  emergency_contact_name text,
  emergency_contact_phone text,
  medical_information text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'kn')),
  share_with_family boolean not null default false
);

create table public.volunteer_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  address text,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  skills text[] not null default '{}',
  verified boolean not null default false,
  available boolean not null default false,
  rating numeric(2,1) not null default 0 check (rating between 0 and 5)
);

create table public.family_connections (
  id uuid primary key default gen_random_uuid(),
  elderly_id uuid not null references public.users(id) on delete cascade,
  family_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  share_medicines boolean not null default false,
  created_at timestamptz not null default now(),
  unique (elderly_id, family_id),
  check (elderly_id <> family_id)
);

create table public.assistance_requests (
  id uuid primary key default gen_random_uuid(),
  elderly_id uuid not null references public.users(id) on delete cascade,
  category text not null,
  description text not null check (length(description) <= 2000),
  location text not null,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  requested_at timestamptz not null,
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High', 'Emergency')),
  status public.request_status not null default 'Pending',
  created_at timestamptz not null default now()
);

create table public.volunteer_assignments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.assistance_requests(id) on delete cascade,
  volunteer_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'Accepted' check (status in ('Accepted', 'In Progress', 'Completed', 'Cancelled')),
  assigned_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (request_id)
);

create table public.request_rejections (
  request_id uuid not null references public.assistance_requests(id) on delete cascade,
  volunteer_id uuid not null references public.users(id) on delete cascade,
  rejected_at timestamptz not null default now(),
  primary key (request_id, volunteer_id)
);

create table public.sos_alerts (
  id uuid primary key default gen_random_uuid(),
  elderly_id uuid not null references public.users(id) on delete cascade,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  status text not null default 'recorded' check (status in ('recorded', 'sent', 'resolved')),
  created_at timestamptz not null default now()
);

create table public.medicine_reminders (
  id uuid primary key default gen_random_uuid(),
  elderly_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  dosage text not null,
  reminder_time time not null,
  frequency text not null,
  taken_at timestamptz,
  missed_at timestamptz,
  notify_family boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null check (type in ('request', 'assignment', 'completion', 'medicine', 'sos', 'family', 'system')),
  title text not null,
  body text not null,
  data jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.assistance_requests(id) on delete cascade,
  author_id uuid not null references public.users(id) on delete cascade,
  volunteer_id uuid not null references public.users(id) on delete cascade,
  stars integer not null check (stars between 1 and 5),
  comment text check (length(comment) <= 2000),
  created_at timestamptz not null default now(),
  unique (request_id, author_id)
);

create table public.user_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.users(id) on delete cascade,
  target_id uuid not null references public.users(id) on delete cascade,
  reason text not null check (length(reason) <= 120),
  details text not null default '' check (length(details) <= 2000),
  status text not null default 'Pending' check (status in ('Pending', 'Reviewed', 'Resolved', 'Dismissed')),
  created_at timestamptz not null default now(),
  check (reporter_id <> target_id)
);

create index assistance_requests_status_idx on public.assistance_requests (status, created_at desc);
create index medicine_reminders_owner_idx on public.medicine_reminders (elderly_id, reminder_time);
create index notifications_owner_idx on public.notifications (user_id, created_at desc);
create index sos_alerts_owner_idx on public.sos_alerts (elderly_id, created_at desc);
create index user_reports_status_idx on public.user_reports (status, created_at desc);

create or replace function public.current_app_role()
returns public.app_role
language sql stable security definer
set search_path = ''
as $$
  select role from public.users where id = (select auth.uid())
$$;

create or replace function public.is_family_of(target uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.family_connections
    where elderly_id = target and family_id = (select auth.uid()) and status = 'accepted'
  )
$$;

create or replace function public.is_connected_family(target uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.family_connections
    where elderly_id = (select auth.uid()) and family_id = target and status = 'accepted'
  )
$$;

create or replace function public.can_view_family_updates(target uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.family_connections fc
    join public.elderly_profiles ep on ep.user_id = fc.elderly_id
    where fc.elderly_id = target and fc.family_id = (select auth.uid())
      and fc.status = 'accepted' and ep.share_with_family
  )
$$;

create or replace function public.is_nearby_matching_request(request_uuid uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.assistance_requests ar
    join public.volunteer_profiles vp on vp.user_id = (select auth.uid())
    where ar.id = request_uuid and ar.status = 'Pending'
      and vp.verified and vp.available
      and ar.latitude is not null and ar.longitude is not null
      and vp.latitude is not null and vp.longitude is not null
      and 6371 * 2 * asin(sqrt(
        power(sin(radians(ar.latitude - vp.latitude) / 2), 2)
        + cos(radians(vp.latitude)) * cos(radians(ar.latitude))
        * power(sin(radians(ar.longitude - vp.longitude) / 2), 2)
      )) <= 25
      and exists (
        select 1 from unnest(vp.skills) as skills(skill)
        where lower(skill) like '%' || case ar.category
          when 'Medicine delivery' then 'medicine'
          when 'Grocery shopping' then 'grocery'
          when 'Hospital visit' then 'hospital'
          when 'Transportation' then 'transport'
          when 'Household assistance' then 'household'
          else lower(ar.category)
        end || '%'
      )
      and not exists (
        select 1 from public.request_rejections rr
        where rr.request_id = ar.id and rr.volunteer_id = (select auth.uid())
      )
  )
$$;

create or replace function public.set_family_connection_status(connection_uuid uuid, next_status text)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or next_status not in ('accepted', 'rejected')
    or not exists (
      select 1 from public.family_connections fc
      where fc.id = connection_uuid and fc.family_id = (select auth.uid()) and fc.status = 'pending'
    ) then
    raise exception 'This family invitation is not available';
  end if;
  update public.family_connections set status = next_status where id = connection_uuid;
  if next_status = 'accepted' then
    insert into public.notifications (user_id, type, title, body, data)
    select elderly_id, 'family', 'Your family connection is active',
      'Your family member accepted the invitation.', jsonb_build_object('connection_id', connection_uuid)
    from public.family_connections where id = connection_uuid;
  end if;
end;
$$;

create or replace function public.set_family_sharing(next_shared boolean)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare caller uuid := (select auth.uid());
begin
  if caller is null or public.current_app_role() <> 'elderly' then
    raise exception 'Only the elderly account can control family sharing';
  end if;
  update public.elderly_profiles set share_with_family = next_shared where user_id = caller;
  update public.family_connections set share_medicines = next_shared
  where elderly_id = caller and status = 'accepted';
end;
$$;

create or replace function public.accept_request(request_uuid uuid)
returns public.assistance_requests
language plpgsql security definer
set search_path = ''
as $$
declare
  request_row public.assistance_requests;
  caller uuid := (select auth.uid());
begin
  if caller is null or public.current_app_role() <> 'volunteer' then
    raise exception 'Only signed-in volunteers can accept requests';
  end if;
  if not exists (
    select 1 from public.volunteer_profiles vp
    where vp.user_id = caller and vp.verified and vp.available
  ) or not public.is_nearby_matching_request(request_uuid) then
    raise exception 'A verified, available volunteer profile is required';
  end if;
  select * into request_row from public.assistance_requests ar
  where ar.id = request_uuid for update;
  if not found or request_row.status <> 'Pending' then
    raise exception 'This request is no longer available';
  end if;
  insert into public.volunteer_assignments (request_id, volunteer_id, status)
  values (request_uuid, caller, 'Accepted');
  update public.assistance_requests set status = 'Accepted'
  where id = request_uuid returning * into request_row;
  insert into public.notifications (user_id, type, title, body, data)
  values (request_row.elderly_id, 'assignment', 'A volunteer accepted your request',
          'A nearby volunteer is ready to help.', jsonb_build_object('request_id', request_uuid));
  return request_row;
end;
$$;

create or replace function public.reject_request(request_uuid uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or public.current_app_role() <> 'volunteer'
    or not public.is_nearby_matching_request(request_uuid) then
    raise exception 'This request is not available for you to pass on';
  end if;
  insert into public.request_rejections (request_id, volunteer_id)
  values (request_uuid, (select auth.uid()))
  on conflict do nothing;
end;
$$;

create or replace function public.set_request_status(request_uuid uuid, next_status public.request_status)
returns public.assistance_requests
language plpgsql security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  request_row public.assistance_requests;
begin
  select * into request_row from public.assistance_requests
  where id = request_uuid for update;
  if not found or caller is null then raise exception 'This request is not available'; end if;
  if public.current_app_role() = 'admin' then
    update public.assistance_requests set status = next_status where id = request_uuid returning * into request_row;
  elsif public.current_app_role() = 'elderly' and request_row.elderly_id = caller
    and next_status = 'Cancelled' and request_row.status in ('Pending', 'Volunteer Assigned', 'Accepted') then
    update public.assistance_requests set status = 'Cancelled' where id = request_uuid returning * into request_row;
  else
    raise exception 'You cannot set this request status';
  end if;
  if request_row.status in ('Completed', 'Cancelled') then
    update public.volunteer_assignments set status = request_row.status
    where request_id = request_uuid;
  end if;
  if request_row.status = 'Cancelled' then
    insert into public.notifications (user_id, type, title, body, data)
    select va.volunteer_id, 'request', 'A request was cancelled', 'An elderly user cancelled an assistance request.',
      jsonb_build_object('request_id', request_uuid)
    from public.volunteer_assignments va where va.request_id = request_uuid;
  end if;
  return request_row;
end;
$$;

create or replace function public.update_assigned_request(request_uuid uuid, next_status public.request_status)
returns public.assistance_requests
language plpgsql security definer
set search_path = ''
as $$
declare
  request_row public.assistance_requests;
  caller uuid := (select auth.uid());
begin
  if caller is null or public.current_app_role() <> 'volunteer'
    or next_status not in ('In Progress', 'Completed') then
    raise exception 'Invalid volunteer request update';
  end if;
  if not exists (
    select 1 from public.volunteer_assignments va
    where va.request_id = request_uuid and va.volunteer_id = caller
  ) then
    raise exception 'You are not assigned to this request';
  end if;
  update public.assistance_requests set status = next_status
  where id = request_uuid and status in ('Accepted', 'Volunteer Assigned', 'In Progress')
  returning * into request_row;
  if not found then raise exception 'This request cannot be updated'; end if;
  update public.volunteer_assignments
  set status = next_status, completed_at = case when next_status = 'Completed' then now() else null end
  where request_id = request_uuid and volunteer_id = caller;
  insert into public.notifications (user_id, type, title, body, data)
  values (
    request_row.elderly_id,
    case when next_status = 'Completed' then 'completion' else 'assignment' end,
    case when next_status = 'Completed' then 'Your request is complete' else 'Your volunteer is on the way' end,
    case when next_status = 'Completed' then 'Your assistance request has been completed.' else 'Your volunteer has started helping.' end,
    jsonb_build_object('request_id', request_uuid)
  );
  return request_row;
end;
$$;

create or replace function public.set_volunteer_verification(volunteer_uuid uuid, next_verified boolean)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or public.current_app_role() <> 'admin' then
    raise exception 'Only administrators can verify volunteers';
  end if;
  update public.volunteer_profiles set verified = next_verified where user_id = volunteer_uuid;
  if not found then raise exception 'Volunteer profile was not found'; end if;
end;
$$;

revoke all on function public.is_family_of(uuid) from public;
revoke all on function public.is_connected_family(uuid) from public;
revoke all on function public.can_view_family_updates(uuid) from public;
revoke all on function public.is_nearby_matching_request(uuid) from public;
revoke all on function public.current_app_role() from public;
revoke all on function public.set_family_connection_status(uuid, text) from public;
revoke all on function public.set_family_sharing(boolean) from public;
revoke all on function public.accept_request(uuid) from public;
revoke all on function public.reject_request(uuid) from public;
revoke all on function public.update_assigned_request(uuid, public.request_status) from public;
revoke all on function public.set_request_status(uuid, public.request_status) from public;
revoke all on function public.set_volunteer_verification(uuid, boolean) from public;
grant execute on function public.is_family_of(uuid) to authenticated;
grant execute on function public.is_connected_family(uuid) to authenticated;
grant execute on function public.can_view_family_updates(uuid) to authenticated;
grant execute on function public.is_nearby_matching_request(uuid) to authenticated;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.set_family_connection_status(uuid, text) to authenticated;
grant execute on function public.set_family_sharing(boolean) to authenticated;
grant execute on function public.accept_request(uuid) to authenticated;
grant execute on function public.reject_request(uuid) to authenticated;
grant execute on function public.update_assigned_request(uuid, public.request_status) to authenticated;
grant execute on function public.set_request_status(uuid, public.request_status) to authenticated;
grant execute on function public.set_volunteer_verification(uuid, boolean) to authenticated;

alter table public.users enable row level security;
alter table public.elderly_profiles enable row level security;
alter table public.volunteer_profiles enable row level security;
alter table public.family_connections enable row level security;
alter table public.assistance_requests enable row level security;
alter table public.volunteer_assignments enable row level security;
alter table public.request_rejections enable row level security;
alter table public.sos_alerts enable row level security;
alter table public.medicine_reminders enable row level security;
alter table public.notifications enable row level security;
alter table public.ratings enable row level security;
alter table public.user_reports enable row level security;

create policy "Users see themselves, connected family, and verified volunteers"
on public.users for select to authenticated
using (
  id = (select auth.uid())
  or (role = 'elderly' and public.is_family_of(id))
  or (role = 'family' and public.is_connected_family(id))
  or (role = 'volunteer' and exists (
    select 1 from public.volunteer_profiles vp where vp.user_id = id and vp.verified
  ))
  or public.current_app_role() = 'admin'
);
create policy "Elderly profiles controlled by owner and connected family"
on public.elderly_profiles for select to authenticated
using (user_id = (select auth.uid()) or public.current_app_role() = 'admin');
create policy "Elderly manage own profile" on public.elderly_profiles for all to authenticated
using (user_id = (select auth.uid()) and public.current_app_role() = 'elderly')
with check (user_id = (select auth.uid()) and public.current_app_role() = 'elderly');

create policy "Verified volunteer profiles are discoverable"
on public.volunteer_profiles for select to authenticated
using (user_id = (select auth.uid()) or verified or public.current_app_role() = 'admin');
create policy "Volunteers manage their own profile"
on public.volunteer_profiles for select to authenticated
using (user_id = (select auth.uid()) and public.current_app_role() = 'volunteer')
;
create policy "Volunteers insert their own profile"
on public.volunteer_profiles for insert to authenticated
with check (user_id = (select auth.uid()) and public.current_app_role() = 'volunteer');
create policy "Admins verify volunteer profiles"
on public.volunteer_profiles for update to authenticated
using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');

create policy "Family connections visible to participants"
on public.family_connections for select to authenticated
using (elderly_id = (select auth.uid()) or family_id = (select auth.uid()) or public.current_app_role() = 'admin');
create policy "Elderly create family invitations"
on public.family_connections for insert to authenticated
with check (elderly_id = (select auth.uid()) and public.current_app_role() = 'elderly');
create policy "Elderly view their connection status"
on public.family_connections for update to authenticated
using (elderly_id = (select auth.uid()))
with check (elderly_id = (select auth.uid()));
create policy "Elderly remove their family connections"
on public.family_connections for delete to authenticated
using (elderly_id = (select auth.uid()) or public.current_app_role() = 'admin');

create policy "Requests visible to owner, assigned volunteer and connected family"
on public.assistance_requests for select to authenticated
using (
  elderly_id = (select auth.uid())
  or public.can_view_family_updates(elderly_id)
  or public.current_app_role() = 'admin'
  or (public.current_app_role() = 'volunteer' and public.is_nearby_matching_request(id))
  or exists (
    select 1 from public.volunteer_assignments va
    where va.request_id = id and va.volunteer_id = (select auth.uid())
  )
);
create policy "Elderly users create requests"
on public.assistance_requests for insert to authenticated
with check (elderly_id = (select auth.uid()) and public.current_app_role() = 'elderly');
create policy "Assignments visible to participants and family"
on public.volunteer_assignments for select to authenticated
using (
  volunteer_id = (select auth.uid())
  or public.current_app_role() = 'admin'
  or exists (select 1 from public.assistance_requests ar where ar.id = request_id and (ar.elderly_id = (select auth.uid()) or public.is_family_of(ar.elderly_id)))
);
create policy "Verified available volunteers accept pending requests"
on public.volunteer_assignments for insert to authenticated
with check (
  volunteer_id = (select auth.uid()) and public.current_app_role() = 'volunteer'
  and exists (select 1 from public.volunteer_profiles vp where vp.user_id = (select auth.uid()) and vp.verified and vp.available)
  and exists (select 1 from public.assistance_requests ar where ar.id = request_id and ar.status = 'Pending')
);
create policy "Volunteers see their own request rejections"
on public.request_rejections for select to authenticated
using (volunteer_id = (select auth.uid()) or public.current_app_role() = 'admin');
create policy "Admins update assignments"
on public.volunteer_assignments for update to authenticated
using (public.current_app_role() = 'admin')
with check (public.current_app_role() = 'admin');

create policy "SOS alerts visible to owner, family and admins"
on public.sos_alerts for select to authenticated
using (elderly_id = (select auth.uid()) or public.is_family_of(elderly_id) or public.current_app_role() = 'admin');
create policy "Elderly users create their own SOS alerts"
on public.sos_alerts for insert to authenticated
with check (elderly_id = (select auth.uid()) and public.current_app_role() = 'elderly');

create policy "Medicines visible to owner and opted-in family"
on public.medicine_reminders for select to authenticated
using (
  elderly_id = (select auth.uid()) or public.current_app_role() = 'admin'
  or (notify_family and exists (
    select 1 from public.family_connections fc
    where fc.elderly_id = elderly_id and fc.family_id = (select auth.uid())
      and fc.status = 'accepted' and fc.share_medicines
  ))
);
create policy "Elderly users manage their medicines"
on public.medicine_reminders for all to authenticated
using (elderly_id = (select auth.uid()) and public.current_app_role() = 'elderly')
with check (elderly_id = (select auth.uid()) and public.current_app_role() = 'elderly');

create policy "Users view their own notifications"
on public.notifications for select to authenticated
using (user_id = (select auth.uid()));
create policy "Users mark their own notifications read"
on public.notifications for update to authenticated
using (user_id = (select auth.uid()) and type <> 'sos')
with check (user_id = (select auth.uid()) and type <> 'sos');

create policy "Ratings visible to participants and admins"
on public.ratings for select to authenticated
using (
  author_id = (select auth.uid()) or volunteer_id = (select auth.uid())
  or public.current_app_role() = 'admin'
);
create policy "Request owners can rate their assigned volunteer"
on public.ratings for insert to authenticated
with check (
  author_id = (select auth.uid())
  and exists (
    select 1 from public.assistance_requests ar
    join public.volunteer_assignments va on va.request_id = ar.id
    where ar.id = request_id
      and (ar.elderly_id = (select auth.uid()) or public.can_view_family_updates(ar.elderly_id))
      and ar.status = 'Completed' and va.volunteer_id = volunteer_id
  )
);
create policy "Users create reports for other accounts"
on public.user_reports for insert to authenticated
with check (reporter_id = (select auth.uid()) and target_id <> (select auth.uid()));
create policy "Reporters and admins view reports"
on public.user_reports for select to authenticated
using (reporter_id = (select auth.uid()) or public.current_app_role() = 'admin');
create policy "Admins update report status"
on public.user_reports for update to authenticated
using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');

create or replace function public.refresh_volunteer_rating()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.volunteer_profiles
  set rating = (
    select coalesce(round(avg(stars)::numeric, 1), 0)
    from public.ratings where volunteer_id = new.volunteer_id
  )
  where user_id = new.volunteer_id;
  return new;
end;
$$;

create trigger refresh_rating_after_feedback
after insert on public.ratings
for each row execute procedure public.refresh_volunteer_rating();

revoke insert, update on public.users from authenticated;
revoke update on public.assistance_requests from authenticated;
revoke select on public.users from authenticated;
grant select (id, full_name, role) on public.users to authenticated;
revoke insert, update on public.elderly_profiles from authenticated;
revoke update on public.elderly_profiles from authenticated;
grant update (age, address, latitude, longitude, emergency_contact_name, emergency_contact_phone, medical_information, preferred_language, share_with_family) on public.elderly_profiles to authenticated;
revoke update on public.family_connections from authenticated;
grant update (status) on public.family_connections to authenticated;
revoke insert, update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;
revoke update on public.user_reports from authenticated;
grant update (status) on public.user_reports to authenticated;
revoke update on public.volunteer_profiles from authenticated;
grant update (address, latitude, longitude, skills, available) on public.volunteer_profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare requested_role text := new.raw_user_meta_data ->> 'role';
begin
  if requested_role not in ('elderly', 'volunteer', 'family') then
    raise exception 'Invalid user role';
  end if;
  insert into public.users (id, full_name, role, phone, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), requested_role::public.app_role,
          new.raw_user_meta_data ->> 'phone', new.email);
  if requested_role = 'elderly' then
    insert into public.elderly_profiles (
      user_id, age, address, emergency_contact_name, emergency_contact_phone
    ) values (
      new.id, nullif(new.raw_user_meta_data ->> 'age', '')::integer,
      new.raw_user_meta_data ->> 'address',
      new.raw_user_meta_data ->> 'emergency_contact_name',
      new.raw_user_meta_data ->> 'emergency_contact_phone'
    );
  elsif requested_role = 'volunteer' then
    insert into public.volunteer_profiles (user_id, address, skills)
    values (
      new.id, new.raw_user_meta_data ->> 'address',
      array(select jsonb_array_elements_text(coalesce(new.raw_user_meta_data -> 'skills', '[]'::jsonb)))
    );
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.assistance_requests;
