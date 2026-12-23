-- Bootstrap & business logic functions

-- Create profile row on auth.users insert
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Bootstrap org + default pipeline for first-time user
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

-- Lead conversion (transactional)
create or replace function public.convert_lead(
  p_lead_id uuid,
  p_create_account boolean default true,
  p_create_deal boolean default false,
  p_deal_name text default null,
  p_deal_amount numeric default 0,
  p_account_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead public.leads%rowtype;
  v_uid uuid;
  v_account_id uuid;
  v_contact_id uuid;
  v_deal_id uuid;
  v_pipeline_id uuid;
  v_stage_id uuid;
  v_name text;
begin
  v_uid := (select auth.uid());
  if v_uid is null then raise exception 'Not authenticated'; end if;

  select * into v_lead from public.leads where id = p_lead_id for update;
  if not found then raise exception 'Lead not found'; end if;
  if not public.is_org_member(v_lead.organization_id) then raise exception 'Not authorized'; end if;
  if not public.has_org_role(v_lead.organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]) then
    raise exception 'Not authorized to convert leads';
  end if;
  if v_lead.is_converted then raise exception 'Lead already converted'; end if;

  v_account_id := p_account_id;

  if p_create_account and v_account_id is null and coalesce(trim(v_lead.company), '') <> '' then
    insert into public.accounts (organization_id, name, industry, website, phone, email, annual_revenue, employee_count, owner_id, created_by)
    values (v_lead.organization_id, v_lead.company, v_lead.industry, v_lead.website, v_lead.phone, v_lead.email,
            v_lead.annual_revenue, v_lead.employee_count, v_lead.owner_id, v_uid)
    returning id into v_account_id;
  end if;

  insert into public.contacts (
    organization_id, account_id, first_name, last_name, email, phone, mobile, job_title,
    mailing_address, mailing_city, mailing_state, mailing_country, mailing_postal_code,
    description, owner_id, created_by
  ) values (
    v_lead.organization_id, v_account_id, v_lead.first_name, v_lead.last_name, v_lead.email, v_lead.phone, v_lead.mobile, v_lead.job_title,
    v_lead.address, v_lead.city, v_lead.state, v_lead.country, v_lead.postal_code,
    v_lead.description, v_lead.owner_id, v_uid
  ) returning id into v_contact_id;

  if p_create_deal then
    select id into v_pipeline_id from public.pipelines
      where organization_id = v_lead.organization_id and is_default = true limit 1;
    if v_pipeline_id is null then
      select id into v_pipeline_id from public.pipelines where organization_id = v_lead.organization_id limit 1;
    end if;
    select id into v_stage_id from public.pipeline_stages
      where pipeline_id = v_pipeline_id order by position asc limit 1;

    v_name := coalesce(nullif(trim(p_deal_name), ''), trim(v_lead.first_name || ' ' || v_lead.last_name) || ' Deal');

    insert into public.deals (
      organization_id, pipeline_id, stage_id, name, account_id, contact_id, amount, currency,
      probability, expected_revenue, lead_source, owner_id, created_by, status
    ) values (
      v_lead.organization_id, v_pipeline_id, v_stage_id, v_name, v_account_id, v_contact_id,
      coalesce(p_deal_amount,0), 'USD', 10, coalesce(p_deal_amount,0) * 0.1, v_lead.lead_source, v_lead.owner_id, v_uid, 'open'
    ) returning id into v_deal_id;
  end if;

  update public.leads
  set is_converted = true,
      converted_at = now(),
      converted_account_id = v_account_id,
      converted_contact_id = v_contact_id,
      converted_deal_id = v_deal_id,
      status = 'converted'
  where id = p_lead_id;

  insert into public.audit_logs (organization_id, actor_id, action, entity_type, entity_id, after_data)
  values (v_lead.organization_id, v_uid, 'lead.converted', 'lead', v_lead.id,
    jsonb_build_object('account_id', v_account_id, 'contact_id', v_contact_id, 'deal_id', v_deal_id));

  return jsonb_build_object(
    'lead_id', v_lead.id,
    'account_id', v_account_id,
    'contact_id', v_contact_id,
    'deal_id', v_deal_id
  );
end;
$$;
