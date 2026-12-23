import { requireOrg } from "@/lib/auth";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const ctx = await requireOrg();
  const supabase = await createClient();
  const { data: members } = await supabase.from("organization_members").select("id,role,user_id,profiles(full_name,email)").eq("organization_id", ctx.organization.id).order("joined_at");

  return (
    <div>
      <PageHeader title="Settings" description="Manage your organization and workspace preferences." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Organization</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div><div className="text-muted-foreground">Name</div><div className="font-medium text-slate-900">{ctx.organization.name}</div></div>
            <div><div className="text-muted-foreground">Slug</div><div>{ctx.organization.slug}</div></div>
            <div><div className="text-muted-foreground">Currency</div><div>{ctx.organization.currency}</div></div>
            <div><div className="text-muted-foreground">Timezone</div><div>{ctx.organization.timezone}</div></div>
            <p className="pt-2 text-muted-foreground">Org settings editing can be extended here (name/currency/timezone) with an admin-only server action.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Team members</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {((members ?? []) as Array<Record<string, unknown>>).map((m) => { const profile = m.profiles as { full_name?: string | null; email?: string | null } | null; return (
              <div key={String(m.id)} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                <div>
                  <div className="text-sm font-medium text-slate-900">{profile?.full_name || profile?.email || String(m.user_id)}</div>
                  <div className="text-xs text-muted-foreground">{profile?.email || ""}</div>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 capitalize">{String(m.role).replaceAll("_"," ")}</span>
              </div>
            ); })}
            {(!members || members.length === 0) && <p className="text-sm text-muted-foreground">No members found.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
