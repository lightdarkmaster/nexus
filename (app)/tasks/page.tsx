import { createClient } from "@/lib/supabase/server";
import { requireOrg } from "@/lib/auth";
import { PageHeader, EmptyState } from "@/components/ui/page";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate, titleCase } from "@/utils";

export default async function TasksPage() {
  const ctx = await requireOrg();
  const supabase = await createClient();
  const { data: tasks, error } = await supabase.from("tasks").select("id,title,status,priority,due_date,assigned_to,created_at").eq("organization_id", ctx.organization.id).order("created_at", { ascending: false }).limit(100);

  return (
    <div>
      <PageHeader title="Tasks" description="Track work, follow-ups, and next steps." actionLabel="New task" actionHref="/tasks/new" />
      {error && <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error.message}</div>}
      {!tasks?.length ? <EmptyState title="No tasks yet" description="Create a task to keep work moving." actionLabel="New task" actionHref="/tasks/new" /> : (
        <div className="rounded-xl border border-border bg-white"><Table>
          <THead><TR><TH>Title</TH><TH>Due date</TH><TH>Priority</TH><TH>Status</TH></TR></THead>
          <TBody>{(tasks as Array<Record<string, unknown>>).map((t) => (
            <TR key={String(t.id)}>
              <TD className="font-medium text-slate-900">{String(t.title ?? "") }</TD>
              <TD>{formatDate(typeof t.due_date === 'string' ? t.due_date : null)}</TD>
              <TD>{titleCase(String(t.priority ?? 'normal'))}</TD>
              <TD><Badge variant={t.status === 'completed' ? 'success' : t.status === 'in_progress' ? 'default' : 'muted'}>{titleCase(String(t.status ?? 'not_started'))}</Badge></TD>
            </TR>
          ))}</TBody>
        </Table></div>
      )}
    </div>
  );
}
