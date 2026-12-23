import { createClient } from "@/lib/supabase/server";
import { requireOrg } from "@/lib/auth";
import { PageHeader, EmptyState } from "@/components/ui/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { formatCurrency } from "@/utils";

export default async function DealsPage() {
  const ctx = await requireOrg();
  const supabase = await createClient();
  const { data: pipeline } = await supabase.from("pipelines").select("id,name").eq("organization_id", ctx.organization.id).eq("is_default", true).maybeSingle();
  const pipelineId = (pipeline as { id: string } | null)?.id;
  const { data: stages } = pipelineId
    ? await supabase.from("pipeline_stages").select("id,name,position,stage_type").eq("pipeline_id", pipelineId).order("position")
    : { data: [] as Array<Record<string, unknown>> };
  const { data: deals } = await supabase.from("deals").select("id,name,amount,status,stage_id,close_date,account_id").eq("organization_id", ctx.organization.id).order("created_at", { ascending: false }).limit(200);

  const byStage = new Map<string, Array<Record<string, unknown>>>();
  for (const st of (stages ?? []) as Array<Record<string, unknown>>) byStage.set(String(st.id), []);
  for (const d of (deals ?? []) as Array<Record<string, unknown>>) {
    const sid = typeof d.stage_id === "string" ? d.stage_id : null;
    if (sid && byStage.has(sid)) byStage.get(sid)!.push(d);
    else {
      const first = ((stages ?? []) as Array<Record<string, unknown>>)[0];
      if (first && typeof first.id === "string") byStage.get(first.id)?.push(d);
    }
  }

  return (
    <div>
      <PageHeader title="Deals" description="Track opportunities across your sales pipeline." actionLabel="New deal" actionHref="/deals/new" />
      {!stages || stages.length === 0 ? (
        <EmptyState title="No pipeline configured" description="A default pipeline is created during onboarding. If missing, check your Supabase setup." />
      ) : (
        <div className="grid gap-4 overflow-x-auto pb-2 xl:grid-cols-5">
          {((stages ?? []) as Array<Record<string, unknown>>).map((stage) => {
            const items = byStage.get(String(stage.id)) ?? [];
            const total = items.reduce((sum, d) => sum + Number(d.amount || 0), 0);
            return (
              <Card key={String(stage.id)} className="min-w-[260px]">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm">{String(stage.name)}</CardTitle>
                    <span className="text-xs text-muted-foreground">{items.length}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{formatCurrency(total, ctx.organization.currency)}</div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {items.length === 0 && <div className="rounded-md border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-muted-foreground">No deals</div>}
                  {items.map((d) => (
                    <Link key={String(d.id)} href={`/deals/${String(d.id)}`} className="block rounded-lg border border-border bg-white p-3 hover:border-teal-200 hover:bg-teal-50/30">
                      <div className="text-sm font-medium text-slate-900">{String(d.name)}</div>
                      <div className="mt-1 text-sm text-slate-700">{formatCurrency(Number(d.amount || 0), ctx.organization.currency)}</div>
                      <div className="mt-1 text-xs text-muted-foreground">{d.close_date ? `Close ${String(d.close_date)}` : "No close date"}</div>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      <p className="mt-4 text-xs text-muted-foreground">Tip: open a deal to update its stage. Drag-and-drop can be layered on with optimistic updates; stage changes are persisted via server actions.</p>
    </div>
  );
}
