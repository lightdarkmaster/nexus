import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatCurrency, formatDateTime, titleCase } from "@/utils";
import { DeleteButton } from "@/components/crm/delete-button";
import { revalidatePath } from "next/cache";

export default async function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireOrg();
  const supabase = await createClient();
  const { data: deal } = await supabase.from("deals").select("*, accounts(name), contacts(first_name,last_name), pipeline_stages(name)").eq("id", id).eq("organization_id", ctx.organization.id).maybeSingle();
  if (!deal) notFound();

  async function deleteDeal() {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const supabase = await createClient();
    const { error } = await supabase.from("deals").delete().eq("id", id).eq("organization_id", ctx.organization.id);
    if (error) return { error: error.message };
    revalidatePath("/deals"); redirect("/deals");
  }

  const d = deal as Record<string, unknown>; const stage = d.pipeline_stages as { name?: string } | null; const account = d.accounts as { name?: string } | null; const contact = d.contacts as { first_name?: string; last_name?: string } | null;
  return (
    <div>
      <PageHeader title={String(d.name ?? 'Deal')} description={String(stage?.name || 'Deal')} action={canWrite(ctx.role) ? <div className="flex gap-2"><Link href={`/deals/${id}/edit`}><Button variant="outline">Edit</Button></Link><DeleteButton action={deleteDeal} /></div> : undefined} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2"><CardHeader><CardTitle>Deal details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount" value={formatCurrency(Number(d.amount || 0), String(d.currency || ctx.organization.currency))} />
            <Field label="Status" value={titleCase(String(d.status || 'open'))} />
            <Field label="Stage" value={stage?.name ?? null} />
            <Field label="Probability" value={d.probability != null ? `${d.probability}%` : null} />
            <Field label="Expected revenue" value={d.expected_revenue != null ? formatCurrency(Number(d.expected_revenue), String(d.currency || ctx.organization.currency)) : null} />
            <Field label="Close date" value={d.close_date as string | null} />
            <Field label="Account" value={account?.name && typeof d.account_id === 'string' ? <Link className="text-teal-700 hover:underline" href={`/accounts/${d.account_id}`}>{account.name}</Link> : null} />
            <Field label="Contact" value={contact && typeof d.contact_id === 'string' ? <Link className="text-teal-700 hover:underline" href={`/contacts/${d.contact_id}`}>{String(contact.first_name ?? '')} {String(contact.last_name ?? '')}</Link> : null} />
            <div className="sm:col-span-2"><Field label="Description" value={d.description as string | null} /></div>
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Record info</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><div><div className="text-muted-foreground">Created</div><div>{formatDateTime(String(d.created_at || ''))}</div></div><div><div className="text-muted-foreground">Updated</div><div>{formatDateTime(String(d.updated_at || ''))}</div></div></CardContent></Card>
      </div>
    </div>
  );
}
function Field({ label, value }: { label: string; value: React.ReactNode }) { return <div><div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div><div className="mt-1 text-sm text-slate-900">{value ?? "—"}</div></div>; }
