import { createClient } from "@/lib/supabase/server";
import { requireOrg } from "@/lib/auth";
import { PageHeader, EmptyState } from "@/components/ui/page";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, titleCase } from "@/utils";

export default async function ActivitiesPage() {
  const ctx = await requireOrg();
  const supabase = await createClient();
  const { data: activities, error } = await supabase.from("activities").select("id,type,subject,status,priority,due_date,related_type,related_id,created_at").eq("organization_id", ctx.organization.id).order("created_at", { ascending: false }).limit(100);

  return (
    <div>
      <PageHeader title="Activities" description="Calls, meetings, emails, and follow-ups across your CRM." actionLabel="New activity" actionHref="/activities/new" />
      {error && <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error.message}</div>}
      {!activities?.length ? <EmptyState title="No activities yet" description="Log calls, meetings, and follow-ups to keep context." actionLabel="New activity" actionHref="/activities/new" /> : (
        <div className="rounded-xl border border-border bg-white"><Table>
          <THead><TR><TH>Subject</TH><TH>Type</TH><TH>Related</TH><TH>Due</TH><TH>Status</TH><TH>Priority</TH></TR></THead>
          <TBody>{(activities as Array<Record<string, unknown>>).map((a) => (
            <TR key={String(a.id)}>
              <TD className="font-medium text-slate-900">{String(a.subject ?? "")}</TD>
              <TD>{titleCase(String(a.type ?? 'task'))}</TD>
              <TD>{a.related_type ? <span className="text-slate-600">{titleCase(String(a.related_type))}</span> : "—"}</TD>
              <TD>{a.due_date ? formatDateTime(String(a.due_date)) : "—"}</TD>
              <TD><Badge variant={a.status === 'completed' ? 'success' : a.status === 'in_progress' ? 'default' : 'muted'}>{titleCase(String(a.status ?? 'not_started'))}</Badge></TD>
              <TD>{titleCase(String(a.priority ?? 'normal'))}</TD>
            </TR>
          ))}</TBody>
        </Table></div>
      )}
      <p className="mt-4 text-xs text-muted-foreground">Note: activity creation is supported; detailed per-record timelines appear on record pages in this foundation build.</p>
    </div>
  );
}
