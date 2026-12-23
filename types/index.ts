export type AppRole = "super_admin" | "admin" | "sales_manager" | "sales_rep" | "read_only";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  job_title: string | null;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  currency: string;
  timezone: string;
  date_format: string;
}

export interface Membership {
  id: string;
  organization_id: string;
  user_id: string;
  role: AppRole;
  is_active: boolean;
}

export interface Lead {
  id: string;
  organization_id: string;
  first_name: string;
  last_name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  website: string | null;
  job_title: string | null;
  industry: string | null;
  lead_source: string | null;
  status: "new" | "contacted" | "qualified" | "unqualified" | "nurturing" | "converted";
  rating: string | null;
  annual_revenue: number | null;
  employee_count: number | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postal_code: string | null;
  description: string | null;
  owner_id: string | null;
  created_by: string | null;
  is_converted: boolean;
  converted_at: string | null;
  converted_account_id: string | null;
  converted_contact_id: string | null;
  converted_deal_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  organization_id: string;
  account_id: string | null;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  job_title: string | null;
  department: string | null;
  mailing_address: string | null;
  mailing_city: string | null;
  mailing_state: string | null;
  mailing_country: string | null;
  mailing_postal_code: string | null;
  description: string | null;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Account {
  id: string;
  organization_id: string;
  name: string;
  account_type: string | null;
  industry: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  annual_revenue: number | null;
  employee_count: number | null;
  billing_address: string | null;
  billing_city: string | null;
  billing_state: string | null;
  billing_country: string | null;
  description: string | null;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Pipeline {
  id: string;
  organization_id: string;
  name: string;
  is_default: boolean;
}

export interface PipelineStage {
  id: string;
  organization_id: string;
  pipeline_id: string;
  name: string;
  position: number;
  probability: number;
  stage_type: "open" | "won" | "lost";
}

export interface Deal {
  id: string;
  organization_id: string;
  pipeline_id: string | null;
  stage_id: string | null;
  name: string;
  account_id: string | null;
  contact_id: string | null;
  amount: number;
  currency: string;
  close_date: string | null;
  probability: number | null;
  expected_revenue: number | null;
  deal_type: string | null;
  lead_source: string | null;
  description: string | null;
  status: "open" | "won" | "lost";
  closed_reason: string | null;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  organization_id: string;
  title: string;
  description: string | null;
  related_type: "lead" | "contact" | "account" | "deal" | null;
  related_id: string | null;
  assigned_to: string | null;
  due_date: string | null;
  priority: "low" | "normal" | "high" | "urgent";
  status: "not_started" | "in_progress" | "completed" | "deferred" | "cancelled";
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  organization_id: string;
  type: "task" | "call" | "meeting" | "email" | "follow_up";
  subject: string;
  description: string | null;
  related_type: "lead" | "contact" | "account" | "deal" | null;
  related_id: string | null;
  owner_id: string | null;
  due_date: string | null;
  start_time: string | null;
  end_time: string | null;
  priority: "low" | "normal" | "high" | "urgent";
  status: "not_started" | "in_progress" | "completed" | "deferred" | "cancelled";
  created_at: string;
}
