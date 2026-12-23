-- Nexus CRM initial schema
-- Multi-tenant CRM with RLS. Uses auth.users from Supabase Auth.

create extension if not exists pgcrypto;

-- Enums
do $$ begin
  create type public.app_role as enum ('super_admin','admin','sales_manager','sales_rep','read_only');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lead_status as enum ('new','contacted','qualified','unqualified','nurturing','converted');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.activity_type as enum ('task','call','meeting','email','follow_up');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.activity_status as enum ('not_started','in_progress','completed','deferred','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_priority as enum ('low','normal','high','urgent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.deal_stage_type as enum ('open','won','lost');
exception when duplicate_object then null; end $$;

-- Utility: updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  phone text,
  job_title text,
  timezone text default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

-- Organizations
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  email text,
  phone text,
  website text,
  address text,
  city text,
  state text,
  country text,
  timezone text not null default 'UTC',
  currency text not null default 'USD',
  date_format text not null default 'MMM d, yyyy',
  fiscal_year_start int not null default 1 check (fiscal_year_start between 1 and 12),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger organizations_set_updated_at before update on public.organizations
for each row execute function public.set_updated_at();

-- Organization members (RBAC)
create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null default 'sales_rep',
  manager_id uuid references public.profiles(id) on delete set null,
  is_active boolean not null default true,
  invited_by uuid references public.profiles(id) on delete set null,
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);
create index if not exists org_members_org_idx on public.organization_members(organization_id);
create index if not exists org_members_user_idx on public.organization_members(user_id);
create trigger org_members_set_updated_at before update on public.organization_members
for each row execute function public.set_updated_at();

-- Helper functions for RLS
create or replace function public.is_org_member(org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = org_id
      and m.user_id = (select auth.uid())
      and m.is_active = true
  );
$$;

create or replace function public.has_org_role(org_id uuid, allowed_roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = org_id
      and m.user_id = (select auth.uid())
      and m.is_active = true
      and m.role = any(allowed_roles)
  );
$$;

-- CRM lookup/config tables
create table if not exists public.pipelines (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, name)
);
create index if not exists pipelines_org_idx on public.pipelines(organization_id);
create trigger pipelines_set_updated_at before update on public.pipelines
for each row execute function public.set_updated_at();

create table if not exists public.pipeline_stages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  pipeline_id uuid not null references public.pipelines(id) on delete cascade,
  name text not null,
  position int not null default 0,
  probability int not null default 0 check (probability between 0 and 100),
  stage_type public.deal_stage_type not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pipeline_id, name)
);
create index if not exists pipeline_stages_pipeline_idx on public.pipeline_stages(pipeline_id);
create index if not exists pipeline_stages_org_idx on public.pipeline_stages(organization_id);
create trigger pipeline_stages_set_updated_at before update on public.pipeline_stages
for each row execute function public.set_updated_at();

create table if not exists public.lead_sources (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, name)
);
create index if not exists lead_sources_org_idx on public.lead_sources(organization_id);

-- Core CRM tables
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  account_type text,
  industry text,
  website text,
  phone text,
  email text,
  annual_revenue numeric(14,2),
  employee_count int,
  billing_address text,
  billing_city text,
  billing_state text,
  billing_country text,
  billing_postal_code text,
  shipping_address text,
  shipping_city text,
  shipping_state text,
  shipping_country text,
  shipping_postal_code text,
  description text,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists accounts_org_idx on public.accounts(organization_id);
create index if not exists accounts_owner_idx on public.accounts(owner_id);
create index if not exists accounts_name_idx on public.accounts(organization_id, name);
create trigger accounts_set_updated_at before update on public.accounts
for each row execute function public.set_updated_at();

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  mobile text,
  job_title text,
  department text,
  mailing_address text,
  mailing_city text,
  mailing_state text,
  mailing_country text,
  mailing_postal_code text,
  date_of_birth date,
  description text,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists contacts_org_idx on public.contacts(organization_id);
create index if not exists contacts_account_idx on public.contacts(account_id);
create index if not exists contacts_owner_idx on public.contacts(owner_id);
create index if not exists contacts_name_idx on public.contacts(organization_id, last_name, first_name);
create index if not exists contacts_email_idx on public.contacts(organization_id, lower(email));
create trigger contacts_set_updated_at before update on public.contacts
for each row execute function public.set_updated_at();

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  company text,
  email text,
  phone text,
  mobile text,
  website text,
  job_title text,
  industry text,
  lead_source text,
  status public.lead_status not null default 'new',
  rating text,
  annual_revenue numeric(14,2),
  employee_count int,
  address text,
  city text,
  state text,
  country text,
  postal_code text,
  description text,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  is_converted boolean not null default false,
  converted_at timestamptz,
  converted_account_id uuid references public.accounts(id) on delete set null,
  converted_contact_id uuid references public.contacts(id) on delete set null,
  converted_deal_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_org_idx on public.leads(organization_id);
create index if not exists leads_owner_idx on public.leads(owner_id);
create index if not exists leads_status_idx on public.leads(organization_id, status);
create index if not exists leads_email_idx on public.leads(organization_id, lower(email));
create index if not exists leads_created_idx on public.leads(organization_id, created_at desc);
create trigger leads_set_updated_at before update on public.leads
for each row execute function public.set_updated_at();

create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  pipeline_id uuid references public.pipelines(id) on delete set null,
  stage_id uuid references public.pipeline_stages(id) on delete set null,
  name text not null,
  account_id uuid references public.accounts(id) on delete set null,
  contact_id uuid references public.contacts(id) on delete set null,
  amount numeric(14,2) not null default 0,
  currency text not null default 'USD',
  close_date date,
  probability int check (probability between 0 and 100),
  expected_revenue numeric(14,2),
  deal_type text,
  lead_source text,
  description text,
  status public.deal_stage_type not null default 'open',
  closed_reason text,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists deals_org_idx on public.deals(organization_id);
create index if not exists deals_owner_idx on public.deals(owner_id);
create index if not exists deals_stage_idx on public.deals(stage_id);
create index if not exists deals_pipeline_idx on public.deals(pipeline_id);
create index if not exists deals_close_date_idx on public.deals(organization_id, close_date);
create trigger deals_set_updated_at before update on public.deals
for each row execute function public.set_updated_at();

alter table public.leads
  add constraint leads_converted_deal_fk
  foreign key (converted_deal_id) references public.deals(id) on delete set null;

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  type public.activity_type not null default 'task',
  subject text not null,
  description text,
  related_type text check (related_type in ('lead','contact','account','deal')),
  related_id uuid,
  owner_id uuid references public.profiles(id) on delete set null,
  due_date timestamptz,
  start_time timestamptz,
  end_time timestamptz,
  priority public.task_priority not null default 'normal',
  status public.activity_status not null default 'not_started',
  completed_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists activities_org_idx on public.activities(organization_id);
create index if not exists activities_owner_idx on public.activities(owner_id);
create index if not exists activities_related_idx on public.activities(organization_id, related_type, related_id);
create index if not exists activities_due_idx on public.activities(organization_id, due_date);
create trigger activities_set_updated_at before update on public.activities
for each row execute function public.set_updated_at();

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  related_type text check (related_type in ('lead','contact','account','deal')),
  related_id uuid,
  assigned_to uuid references public.profiles(id) on delete set null,
  due_date date,
  priority public.task_priority not null default 'normal',
  status public.activity_status not null default 'not_started',
  is_recurring boolean not null default false,
  recurrence_rule text,
  reminder_at timestamptz,
  completed_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tasks_org_idx on public.tasks(organization_id);
create index if not exists tasks_assigned_idx on public.tasks(assigned_to);
create index if not exists tasks_due_idx on public.tasks(organization_id, due_date);
create trigger tasks_set_updated_at before update on public.tasks
for each row execute function public.set_updated_at();

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  body text not null,
  related_type text not null check (related_type in ('lead','contact','account','deal','task','activity')),
  related_id uuid not null,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notes_org_related_idx on public.notes(organization_id, related_type, related_id);
create trigger notes_set_updated_at before update on public.notes
for each row execute function public.set_updated_at();

create table if not exists public.attachments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  related_type text not null check (related_type in ('lead','contact','account','deal','task','activity')),
  related_id uuid not null,
  bucket text not null default 'crm-attachments',
  path text not null,
  file_name text not null,
  file_size bigint,
  content_type text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists attachments_org_related_idx on public.attachments(organization_id, related_type, related_id);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  entity_type text,
  entity_id uuid,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications(user_id, is_read, created_at desc);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_org_idx on public.audit_logs(organization_id, created_at desc);
create index if not exists audit_logs_entity_idx on public.audit_logs(organization_id, entity_type, entity_id);

create table if not exists public.deal_stage_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  deal_id uuid not null references public.deals(id) on delete cascade,
  from_stage_id uuid references public.pipeline_stages(id) on delete set null,
  to_stage_id uuid references public.pipeline_stages(id) on delete set null,
  changed_by uuid references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now(),
  note text
);
create index if not exists deal_stage_history_deal_idx on public.deal_stage_history(deal_id, changed_at desc);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  body text not null,
  author_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists comments_entity_idx on public.comments(organization_id, entity_type, entity_id);
create trigger comments_set_updated_at before update on public.comments
for each row execute function public.set_updated_at();
