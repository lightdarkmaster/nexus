-- RLS policies and security-definer helpers

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.pipelines enable row level security;
alter table public.pipeline_stages enable row level security;
alter table public.lead_sources enable row level security;
alter table public.accounts enable row level security;
alter table public.contacts enable row level security;
alter table public.leads enable row level security;
alter table public.deals enable row level security;
alter table public.activities enable row level security;
alter table public.tasks enable row level security;
alter table public.notes enable row level security;
alter table public.attachments enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;
alter table public.deal_stage_history enable row level security;
alter table public.comments enable row level security;

-- Profiles
drop policy if exists "profiles_select_own_or_org" on public.profiles;
create policy "profiles_select_own_or_org" on public.profiles
for select to authenticated
using (
  id = (select auth.uid())
  or exists (
    select 1 from public.organization_members m1
    join public.organization_members m2 on m1.organization_id = m2.organization_id
    where m1.user_id = (select auth.uid()) and m1.is_active = true
      and m2.user_id = profiles.id and m2.is_active = true
  )
);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert to authenticated
with check (id = (select auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Organizations
drop policy if exists "orgs_select_member" on public.organizations;
create policy "orgs_select_member" on public.organizations
for select to authenticated
using (public.is_org_member(id));

drop policy if exists "orgs_insert_authenticated" on public.organizations;
create policy "orgs_insert_authenticated" on public.organizations
for insert to authenticated
with check ((select auth.uid()) is not null);

drop policy if exists "orgs_update_admin" on public.organizations;
create policy "orgs_update_admin" on public.organizations
for update to authenticated
using (public.has_org_role(id, array['super_admin','admin']::public.app_role[]))
with check (public.has_org_role(id, array['super_admin','admin']::public.app_role[]));

-- Organization members
drop policy if exists "members_select_org" on public.organization_members;
create policy "members_select_org" on public.organization_members
for select to authenticated
using (public.is_org_member(organization_id) or user_id = (select auth.uid()));

drop policy if exists "members_insert_self_or_admin" on public.organization_members;
drop policy if exists "members_insert_admin_only" on public.organization_members;
create policy "members_insert_admin_only" on public.organization_members
for insert to authenticated
with check (
  public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[])
);

drop policy if exists "members_update_admin" on public.organization_members;
create policy "members_update_admin" on public.organization_members
for update to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

drop policy if exists "members_delete_admin" on public.organization_members;
create policy "members_delete_admin" on public.organization_members
for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

-- Generic org-scoped policies helper macro pattern (written explicitly per table)

-- Pipelines / stages / lead_sources (read all members, write admin/manager)
drop policy if exists "pipelines_select" on public.pipelines;
create policy "pipelines_select" on public.pipelines for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists "pipelines_write" on public.pipelines;
create policy "pipelines_write" on public.pipelines for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));
drop policy if exists "pipelines_update" on public.pipelines;
create policy "pipelines_update" on public.pipelines for update to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));
drop policy if exists "pipelines_delete" on public.pipelines;
create policy "pipelines_delete" on public.pipelines for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

drop policy if exists "pipeline_stages_select" on public.pipeline_stages;
create policy "pipeline_stages_select" on public.pipeline_stages for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists "pipeline_stages_insert" on public.pipeline_stages;
create policy "pipeline_stages_insert" on public.pipeline_stages for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));
drop policy if exists "pipeline_stages_update" on public.pipeline_stages;
create policy "pipeline_stages_update" on public.pipeline_stages for update to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));
drop policy if exists "pipeline_stages_delete" on public.pipeline_stages;
create policy "pipeline_stages_delete" on public.pipeline_stages for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

drop policy if exists "lead_sources_select" on public.lead_sources;
create policy "lead_sources_select" on public.lead_sources for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists "lead_sources_insert" on public.lead_sources;
create policy "lead_sources_insert" on public.lead_sources for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));
drop policy if exists "lead_sources_update" on public.lead_sources;
create policy "lead_sources_update" on public.lead_sources for update to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));
drop policy if exists "lead_sources_delete" on public.lead_sources;
create policy "lead_sources_delete" on public.lead_sources for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

-- Accounts
drop policy if exists "accounts_select" on public.accounts;
create policy "accounts_select" on public.accounts for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists "accounts_insert" on public.accounts;
create policy "accounts_insert" on public.accounts for insert to authenticated
with check (
  public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[])
);
drop policy if exists "accounts_update" on public.accounts;
create policy "accounts_update" on public.accounts for update to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[])
  or (owner_id = (select auth.uid()) and public.has_org_role(organization_id, array['sales_rep']::public.app_role[]))
)
with check (
  public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[])
);
drop policy if exists "accounts_delete" on public.accounts;
create policy "accounts_delete" on public.accounts for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));

-- Contacts
drop policy if exists "contacts_select" on public.contacts;
create policy "contacts_select" on public.contacts for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists "contacts_insert" on public.contacts;
create policy "contacts_insert" on public.contacts for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "contacts_update" on public.contacts;
create policy "contacts_update" on public.contacts for update to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[])
  or (owner_id = (select auth.uid()) and public.has_org_role(organization_id, array['sales_rep']::public.app_role[]))
)
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "contacts_delete" on public.contacts;
create policy "contacts_delete" on public.contacts for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));

-- Leads
drop policy if exists "leads_select" on public.leads;
create policy "leads_select" on public.leads for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists "leads_insert" on public.leads;
create policy "leads_insert" on public.leads for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "leads_update" on public.leads;
create policy "leads_update" on public.leads for update to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[])
  or (owner_id = (select auth.uid()) and public.has_org_role(organization_id, array['sales_rep']::public.app_role[]))
)
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "leads_delete" on public.leads;
create policy "leads_delete" on public.leads for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));

-- Deals
drop policy if exists "deals_select" on public.deals;
create policy "deals_select" on public.deals for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists "deals_insert" on public.deals;
create policy "deals_insert" on public.deals for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "deals_update" on public.deals;
create policy "deals_update" on public.deals for update to authenticated
using (
  public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[])
  or (owner_id = (select auth.uid()) and public.has_org_role(organization_id, array['sales_rep']::public.app_role[]))
)
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "deals_delete" on public.deals;
create policy "deals_delete" on public.deals for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));

-- Activities / Tasks / Notes / Comments / Attachments / Notifications / Audit / History
-- (org member read; members with write roles can mutate; notifications limited to user)
drop policy if exists "activities_select" on public.activities;
create policy "activities_select" on public.activities for select to authenticated using (public.is_org_member(organization_id));
drop policy if exists "activities_insert" on public.activities;
create policy "activities_insert" on public.activities for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "activities_update" on public.activities;
create policy "activities_update" on public.activities for update to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "activities_delete" on public.activities;
create policy "activities_delete" on public.activities for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]) or owner_id = (select auth.uid()));

drop policy if exists "tasks_select" on public.tasks;
create policy "tasks_select" on public.tasks for select to authenticated using (public.is_org_member(organization_id));
drop policy if exists "tasks_insert" on public.tasks;
create policy "tasks_insert" on public.tasks for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "tasks_update" on public.tasks;
create policy "tasks_update" on public.tasks for update to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]))
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "tasks_delete" on public.tasks;
create policy "tasks_delete" on public.tasks for delete to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]) or assigned_to = (select auth.uid()) or created_by = (select auth.uid()));

drop policy if exists "notes_select" on public.notes;
create policy "notes_select" on public.notes for select to authenticated using (public.is_org_member(organization_id));
drop policy if exists "notes_insert" on public.notes;
create policy "notes_insert" on public.notes for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "notes_update" on public.notes;
create policy "notes_update" on public.notes for update to authenticated
using (author_id = (select auth.uid()) or public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]))
with check (author_id = (select auth.uid()) or public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));
drop policy if exists "notes_delete" on public.notes;
create policy "notes_delete" on public.notes for delete to authenticated
using (author_id = (select auth.uid()) or public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

drop policy if exists "attachments_select" on public.attachments;
create policy "attachments_select" on public.attachments for select to authenticated using (public.is_org_member(organization_id));
drop policy if exists "attachments_insert" on public.attachments;
create policy "attachments_insert" on public.attachments for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "attachments_delete" on public.attachments;
create policy "attachments_delete" on public.attachments for delete to authenticated
using (uploaded_by = (select auth.uid()) or public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

drop policy if exists "notifications_select" on public.notifications;
create policy "notifications_select" on public.notifications for select to authenticated
using (user_id = (select auth.uid()) and public.is_org_member(organization_id));
drop policy if exists "notifications_update" on public.notifications;
create policy "notifications_update" on public.notifications for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
drop policy if exists "notifications_insert" on public.notifications;
create policy "notifications_insert" on public.notifications for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));

drop policy if exists "audit_logs_select" on public.audit_logs;
create policy "audit_logs_select" on public.audit_logs for select to authenticated
using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));
drop policy if exists "audit_logs_insert" on public.audit_logs;
create policy "audit_logs_insert" on public.audit_logs for insert to authenticated
with check (public.is_org_member(organization_id));

drop policy if exists "deal_stage_history_select" on public.deal_stage_history;
create policy "deal_stage_history_select" on public.deal_stage_history for select to authenticated
using (public.is_org_member(organization_id));
drop policy if exists "deal_stage_history_insert" on public.deal_stage_history;
create policy "deal_stage_history_insert" on public.deal_stage_history for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));

drop policy if exists "comments_select" on public.comments;
create policy "comments_select" on public.comments for select to authenticated using (public.is_org_member(organization_id));
drop policy if exists "comments_insert" on public.comments;
create policy "comments_insert" on public.comments for insert to authenticated
with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
drop policy if exists "comments_update" on public.comments;
create policy "comments_update" on public.comments for update to authenticated
using (author_id = (select auth.uid()) or public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]))
with check (author_id = (select auth.uid()) or public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));
drop policy if exists "comments_delete" on public.comments;
create policy "comments_delete" on public.comments for delete to authenticated
using (author_id = (select auth.uid()) or public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));
