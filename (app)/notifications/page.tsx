import { requireOrg } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, EmptyState } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/utils";

export default async function NotificationsPage() {
  const ctx = await requireOrg();
  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("id,title,body,is_read,created_at,type")
    .eq("organization_id", ctx.organization.id)
    .eq("user_id", ctx.user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div>
      <PageHeader title="Notifications" description="Updates about assignments, deals, and tasks." />
      {!notifications?.length ? (
        <EmptyState title="No notifications" description="You're all caught up. Notifications will appear here when key events happen." />
      ) : (
        <Card><CardContent className="divide-y divide-border p-0">
          {(notifications as Array<Record<string, unknown>>).map((n) => (
            <div key={String(n.id)} className="px-6 py-4">
              <div className="flex items-center justify-between gap-4">
                <div className="text-sm font-medium text-slate-900">{String(n.title ?? '')}</div>
                <div className="text-xs text-muted-foreground">{formatDateTime(String(n.created_at ?? ''))}</div>
              </div>
              {n.body ? <div className="mt-1 text-sm text-muted-foreground">{String(n.body)}</div> : null}
            </div>
          ))}
        </CardContent></Card>
      )}
    </div>
  );
}
