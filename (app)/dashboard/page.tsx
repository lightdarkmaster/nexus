import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireOrg } from "@/lib/auth";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/utils";
import { Users, Contact, Building2, BadgeDollarSign, TrendingUp, Clock } from "lucide-react";

type LeadRow = { id: string; first_name: string; last_name: string; company: string | null; status: string; created_at: string };
type DealRow = { id: string; name: string; amount: number | null; status: string; close_date: string | null; created_at: string; expected_revenue: number | null };

export default async function DashboardPage() {
  const ctx = await requireOrg();
  const supabase = await createClient();
  const orgId = ctx.organization.id;
  const today = new Date().toISOString().slice(0, 10);

  const [leadsRes, contactsRes, accountsRes, openDealsRes, wonDealsRes, lostDealsRes, tasksDueRes, openDealRowsRes, recentLeadsRes, recentDealsRes] = await Promise.all([
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("organization_id", orgId),
    supabase.from("contacts").select("id", { count: "exact", head: true }).eq("organization_id", orgId),
    supabase.from("accounts").select("id", { count: "exact", head: true }).eq("organization_id", orgId),
    supabase.from("deals").select("id", { count: "exact", head: true }).eq("organization_id", orgId).eq("status", "open"),
    supabase.from("deals").select("id", { count: "exact", head: true }).eq("organization_id", orgId).eq("status", "won"),
    supabase.from("deals").select("id", { count: "exact", head: true }).eq("organization_id", orgId).eq("status", "lost"),
    supabase.from("tasks").select("id", { count: "exact", head: true }).eq("organization_id", orgId).neq("status", "completed").lte("due_date", today),
    supabase.from("deals").select("amount,expected_revenue,status").eq("organization_id", orgId).eq("status", "open"),
    supabase.from("leads").select("id,first_name,last_name,company,status,created_at").eq("organization_id", orgId).order("created_at", { ascending: false }).limit(5),
    supabase.from("deals").select("id,name,amount,status,close_date,created_at,expected_revenue").eq("organization_id", orgId).order("created_at", { ascending: false }).limit(5),
  ]);

  const leads = leadsRes.count ?? 0;
  const contacts = contactsRes.count ?? 0;
  const accounts = accountsRes.count ?? 0;
  const openDeals = openDealsRes.count ?? 0;
  const wonDeals = wonDealsRes.count ?? 0;
  const lostDeals = lostDealsRes.count ?? 0;
  const tasksDue = tasksDueRes.count ?? 0;

  const openDealRows = (openDealRowsRes.data ?? []) as Pick<DealRow, "amount" | "expected_revenue" | "status">[];
  const pipelineValue = openDealRows.reduce((sum, d) => sum + Number(d.amount || 0), 0);
  const expectedRevenue = openDealRows.reduce((sum, d) => sum + Number(d.expected_revenue || 0), 0);

  const recentLeads = (recentLeadsRes.data ?? []) as LeadRow[];
  const recentDeals = (recentDealsRes.data ?? []) as DealRow[];

  const stats = [
    { label: "Total Leads", value: leads, icon: Users, tone: "text-teal-700 bg-teal-50" },
    { label: "Contacts", value: contacts, icon: Contact, tone: "text-sky-700 bg-sky-50" },
    { label: "Accounts", value: accounts, icon: Building2, tone: "text-violet-700 bg-violet-50" },
    { label: "Open Deals", value: openDeals, icon: BadgeDollarSign, tone: "text-amber-700 bg-amber-50" },
    { label: "Pipeline Value", value: formatCurrency(pipelineValue, ctx.organization.currency), icon: TrendingUp, tone: "text-emerald-700 bg-emerald-50" },
    { label: "Tasks Due / Overdue", value: tasksDue, icon: Clock, tone: "text-rose-700 bg-rose-50" },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" description={`Welcome back, ${ctx.profile?.full_name?.split(" ")[0] || "there"}. Here's your pipeline at a glance.`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${s.tone}`}><Icon className="h-5 w-5" /></div>
                <div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                  <div className="text-2xl font-semibold text-slate-900">{s.value}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between"><CardTitle>Recent Leads</CardTitle><Link className="text-sm text-teal-700 hover:underline" href="/leads">View all</Link></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {recentLeads.length === 0 && <div className="px-6 py-8 text-sm text-muted-foreground">No leads yet. Create your first lead to get started.</div>}
              {recentLeads.map((l) => (
                <Link key={l.id} href={`/leads/${l.id}`} className="flex items-center justify-between px-6 py-3 hover:bg-slate-50">
                  <div>
                    <div className="text-sm font-medium text-slate-900">{l.first_name} {l.last_name}</div>
                    <div className="text-xs text-muted-foreground">{l.company || "No company"}</div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 capitalize">{String(l.status).replace("_", " ")}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between"><CardTitle>Recent Deals</CardTitle><Link className="text-sm text-teal-700 hover:underline" href="/deals">View all</Link></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {recentDeals.length === 0 && <div className="px-6 py-8 text-sm text-muted-foreground">No deals yet. Create a deal to track your pipeline.</div>}
              {recentDeals.map((d) => (
                <Link key={d.id} href={`/deals/${d.id}`} className="flex items-center justify-between px-6 py-3 hover:bg-slate-50">
                  <div>
                    <div className="text-sm font-medium text-slate-900">{d.name}</div>
                    <div className="text-xs text-muted-foreground">{d.close_date ? `Close ${d.close_date}` : "No close date"}</div>
                  </div>
                  <div className="text-sm font-medium text-slate-900">{formatCurrency(Number(d.amount || 0), ctx.organization.currency)}</div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-5"><div className="text-sm text-muted-foreground">Won Deals</div><div className="mt-1 text-2xl font-semibold text-emerald-700">{wonDeals}</div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="text-sm text-muted-foreground">Lost Deals</div><div className="mt-1 text-2xl font-semibold text-rose-700">{lostDeals}</div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="text-sm text-muted-foreground">Expected Revenue (open)</div><div className="mt-1 text-2xl font-semibold text-slate-900">{formatCurrency(expectedRevenue, ctx.organization.currency)}</div></CardContent></Card>
      </div>
    </div>
  );
}
