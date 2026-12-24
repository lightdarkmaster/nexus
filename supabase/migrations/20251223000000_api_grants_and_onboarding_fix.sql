-- Fix repeated onboarding prompts on projects with opt-in Data API exposure.
-- When "Automatically expose new tables" is disabled, authenticated users have
-- no table privileges unless granted explicitly. Without these grants, reads in
-- getCurrentContext() fail and the app loops between /dashboard and /onboarding.
-- RLS remains enabled on every public table and still scopes every row.

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Keep future migrations consistent with the explicit-grant model.
alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges for role postgres in schema public
  grant usage, select on sequences to authenticated;

-- Make workspace creation resilient when a profile row is missing (for example,
-- a user created before handle_new_user was installed) and avoid creating a
-- second organization if the caller already has an active membership.
create or replace function public.bootstrap_organization(org_name text, org_slug text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_org_id uuid;
  uid uuid;
  pipeline_id uuid;
begin
  uid := (select auth.uid());
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  insert into public.profiles (id, email, full_name)
  select u.id, u.email, coalesce(u.raw_user_meta_data ->> 'full_name', '')
  from auth.users u
  where u.id = uid
  on conflict (id) do nothing;

  select organization_id into new_org_id
  from public.organization_members
  where user_id = uid and is_active = true
  order by joined_at asc
  limit 1;

  if new_org_id is not null then
    return new_org_id;
  end if;

  insert into public.organizations (name, slug, created_by)
  values (trim(org_name), trim(org_slug), uid)
  returning id into new_org_id;

  insert into public.organization_members (organization_id, user_id, role, is_active)
  values (new_org_id, uid, 'super_admin', true);

  insert into public.pipelines (organization_id, name, is_default)
  values (new_org_id, 'Default Pipeline', true)
  returning id into pipeline_id;

  insert into public.pipeline_stages (organization_id, pipeline_id, name, position, probability, stage_type)
  values
    (new_org_id, pipeline_id, 'Qualification', 1, 10, 'open'),
    (new_org_id, pipeline_id, 'Needs Analysis', 2, 25, 'open'),
    (new_org_id, pipeline_id, 'Proposal', 3, 50, 'open'),
    (new_org_id, pipeline_id, 'Negotiation', 4, 75, 'open'),
    (new_org_id, pipeline_id, 'Contract Review', 5, 90, 'open'),
    (new_org_id, pipeline_id, 'Closed Won', 6, 100, 'won'),
    (new_org_id, pipeline_id, 'Closed Lost', 7, 0, 'lost');

  insert into public.lead_sources (organization_id, name) values
    (new_org_id, 'Website'), (new_org_id, 'Referral'), (new_org_id, 'Email Campaign'),
    (new_org_id, 'Phone Inquiry'), (new_org_id, 'LinkedIn'), (new_org_id, 'Advertisement'), (new_org_id, 'Other');

  return new_org_id;
end;
$$;
