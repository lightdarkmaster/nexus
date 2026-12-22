import { requireOrg } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ReportsPage() {
  const ctx = await requireOrg();
  const supabase = await createClient();
  const orgId = ctx.organization.id;

  const [{ data: deals }, { data: leads }] = await Promise.all([
    supabase.from("deals").select("amount,status,stage_id,created_at,close_date").eq("organization_id", orgId),
    supabase.from("leads").select("status,lead_source,created_at").eq("organization_id", orgId),
  ]);

  const dealRows = (deals ?? []) as Array<Record<string, unknown>>;
  const leadRows = (leads ?? []) as Array<Record<string, unknown>>;
  const totalPipeline = dealRows.filter((d) => d.status === "open").reduce((sum, d) => sum + Number(d.amount || 0), 0);
  const wonRevenue = dealRows.filter((d) => d.status === "won").reduce((sum, d) => sum + Number(d.amount || 0), 0);
  const lostCount = dealRows.filter((d) => d.status === "lost").length;
  const wonCount = dealRows.filter((d) => d.status === "won").length;
  const conversion = leadRows.length ? Math.round((leadRows.filter((l) => l.status === "converted").length / leadRows.length) * 100) : 0;

  const bySource = new Map<string, number>();
  for (const l of leadRows) {
    const k = typeof l.lead_source === "string" && l.lead_source ? l.lead_source : "Unknown";
    bySource.set(k, (bySource.get(k) || 0) + 1);
  }

  return (
    <div>
      <PageHeader title="Reports" description="Sales and lead performance based on live CRM data." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat title="Open pipeline" value={`$${totalPipeline.toLocaleString()}`} />
        <Stat title="Won revenue" value={`$${wonRevenue.toLocaleString()}`} />
        <Stat title="Won / Lost deals" value={`${wonCount} / ${lostCount}`} />
        <Stat title="Lead conversion rate" value={`${conversion}%`} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Leads by source</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[...bySource.entries()].length === 0 && <p className="text-sm text-muted-foreground">No lead data yet.</p>}
            {[...bySource.entries()].sort((a,b)=>b[1]-a[1]).map(([name, count]) => (
              <div key={name} className="flex items-center gap-3">
                <div className="w-32 text-sm text-slate-700">{name}</div>
                <div className="h-2 flex-1 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-teal-600" style={{ width: `${Math.min(100, (count / Math.max(1, leadRows.length)) * 100)}%` }} /></div>
                <div className="w-8 text-right text-sm text-muted-foreground">{count}</div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Lead status breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {["new","contacted","qualified","nurturing","unqualified","converted"].map((s) => {
              const count = leadRows.filter((l) => l.status === s).length;
              return (
                <div key={s} className="flex items-center justify-between text-sm">
                  <span className="capitalize text-slate-700">{s.replace("_"," ")}</span>
                  <span className="font-medium text-slate-900">{count}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ title, value }: { title: string; value: string }) {
  return <Card><CardContent className="p-5"><div className="text-sm text-muted-foreground">{title}</div><div className="mt-1 text-2xl font-semibold text-slate-900">{value}</div></CardContent></Card>;
}
