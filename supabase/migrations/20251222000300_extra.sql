-- Additional tables to satisfy CRM spec / extensibility

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  unique (organization_id, slug)
);
alter table public.roles enable row level security;
create policy "roles_select" on public.roles for select to authenticated using (public.is_org_member(organization_id));
create policy "roles_write" on public.roles for insert to authenticated with check (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));
create policy "roles_update" on public.roles for update to authenticated using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[])) with check (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));
create policy "roles_delete" on public.roles for delete to authenticated using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  description text
);
alter table public.permissions enable row level security;
create policy "permissions_select" on public.permissions for select to authenticated using (true);

create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);
alter table public.role_permissions enable row level security;
create policy "role_permissions_select" on public.role_permissions for select to authenticated
using (exists (select 1 from public.roles r where r.id = role_id and public.is_org_member(r.organization_id)));
create policy "role_permissions_write" on public.role_permissions for insert to authenticated
with check (exists (select 1 from public.roles r where r.id = role_id and public.has_org_role(r.organization_id, array['super_admin','admin']::public.app_role[])));
create policy "role_permissions_delete" on public.role_permissions for delete to authenticated
using (exists (select 1 from public.roles r where r.id = role_id and public.has_org_role(r.organization_id, array['super_admin','admin']::public.app_role[])));

create table if not exists public.lead_statuses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  position int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, name)
);
alter table public.lead_statuses enable row level security;
create policy "lead_statuses_select" on public.lead_statuses for select to authenticated using (public.is_org_member(organization_id));
create policy "lead_statuses_insert" on public.lead_statuses for insert to authenticated with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));
create policy "lead_statuses_update" on public.lead_statuses for update to authenticated using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[])) with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));
create policy "lead_statuses_delete" on public.lead_statuses for delete to authenticated using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

create table if not exists public.industries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (organization_id, name)
);
alter table public.industries enable row level security;
create policy "industries_select" on public.industries for select to authenticated using (public.is_org_member(organization_id));
create policy "industries_insert" on public.industries for insert to authenticated with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));
create policy "industries_delete" on public.industries for delete to authenticated using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

create table if not exists public.custom_fields (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  module text not null check (module in ('leads','contacts','accounts','deals')),
  name text not null,
  label text not null,
  field_type text not null check (field_type in ('text','textarea','number','currency','date','datetime','checkbox','select','multiselect','email','phone','url')),
  options jsonb not null default '[]'::jsonb,
  is_required boolean not null default false,
  is_active boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, module, name)
);
create trigger custom_fields_set_updated_at before update on public.custom_fields for each row execute function public.set_updated_at();
alter table public.custom_fields enable row level security;
create policy "custom_fields_select" on public.custom_fields for select to authenticated using (public.is_org_member(organization_id));
create policy "custom_fields_insert" on public.custom_fields for insert to authenticated with check (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));
create policy "custom_fields_update" on public.custom_fields for update to authenticated using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[])) with check (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));
create policy "custom_fields_delete" on public.custom_fields for delete to authenticated using (public.has_org_role(organization_id, array['super_admin','admin']::public.app_role[]));

create table if not exists public.custom_field_values (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  custom_field_id uuid not null references public.custom_fields(id) on delete cascade,
  entity_type text not null check (entity_type in ('leads','contacts','accounts','deals')),
  entity_id uuid not null,
  value_text text,
  value_number numeric,
  value_bool boolean,
  value_json jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (custom_field_id, entity_id)
);
create index if not exists custom_field_values_entity_idx on public.custom_field_values(organization_id, entity_type, entity_id);
create trigger custom_field_values_set_updated_at before update on public.custom_field_values for each row execute function public.set_updated_at();
alter table public.custom_field_values enable row level security;
create policy "custom_field_values_select" on public.custom_field_values for select to authenticated using (public.is_org_member(organization_id));
create policy "custom_field_values_insert" on public.custom_field_values for insert to authenticated with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
create policy "custom_field_values_update" on public.custom_field_values for update to authenticated using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[])) with check (public.has_org_role(organization_id, array['super_admin','admin','sales_manager','sales_rep']::public.app_role[]));
create policy "custom_field_values_delete" on public.custom_field_values for delete to authenticated using (public.has_org_role(organization_id, array['super_admin','admin','sales_manager']::public.app_role[]));

create table if not exists public.record_ownership_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  previous_owner_id uuid references public.profiles(id) on delete set null,
  new_owner_id uuid references public.profiles(id) on delete set null,
  changed_by uuid references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);
create index if not exists record_ownership_history_entity_idx on public.record_ownership_history(organization_id, entity_type, entity_id);
alter table public.record_ownership_history enable row level security;
create policy "record_ownership_history_select" on public.record_ownership_history for select to authenticated using (public.is_org_member(organization_id));
create policy "record_ownership_history_insert" on public.record_ownership_history for insert to authenticated with check (public.is_org_member(organization_id));

-- Grants for RPCs
grant execute on function public.bootstrap_organization(text, text) to authenticated;
grant execute on function public.convert_lead(uuid, boolean, boolean, text, numeric, uuid) to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.app_role[]) to authenticated;
