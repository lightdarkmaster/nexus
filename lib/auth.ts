import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { AppRole, Membership, Organization, Profile } from "@/types";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type CurrentContext = {
  user: { id: string; email?: string };
  profile: Profile | null;
  membership: Membership | null;
  organization: Organization | null;
  role: AppRole | null;
};

export async function getCurrentContext(): Promise<CurrentContext | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id,email,full_name,avatar_url,phone,job_title")
    .eq("id", user.id)
    .maybeSingle();

  const { data: membership } = await supabase
    .from("organization_members")
    .select("id,organization_id,user_id,role,is_active")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("joined_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  let organization: Organization | null = null;
  if (membership?.organization_id) {
    const { data: org } = await supabase
      .from("organizations")
      .select("id,name,slug,currency,timezone,date_format")
      .eq("id", membership.organization_id)
      .maybeSingle();
    organization = (org as Organization | null) ?? null;
  }

  return {
    user: { id: user.id, email: user.email },
    profile: (profile as Profile | null) ?? null,
    membership: (membership as Membership | null) ?? null,
    organization,
    role: (membership?.role as AppRole | null) ?? null,
  };
}

export async function requireAuth() {
  if (!isSupabaseConfigured()) redirect("/setup");
  const ctx = await getCurrentContext();
  if (!ctx) redirect("/login");
  return ctx;
}

export async function requireOrg() {
  const ctx = await requireAuth();
  if (!ctx.membership || !ctx.organization) redirect("/onboarding");
  return ctx as CurrentContext & { membership: Membership; organization: Organization; role: AppRole };
}

export function canWrite(role: AppRole | null) {
  return role === "super_admin" || role === "admin" || role === "sales_manager" || role === "sales_rep";
}
export function canAdmin(role: AppRole | null) {
  return role === "super_admin" || role === "admin";
}
export function canManageTeam(role: AppRole | null) {
  return role === "super_admin" || role === "admin" || role === "sales_manager";
}
