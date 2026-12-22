import { createClient } from "@/lib/supabase/server";
import { requireOrg, canWrite } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDateTime, titleCase } from "@/utils";
import { DeleteButton } from "@/components/crm/delete-button";
import { revalidatePath } from "next/cache";

export default async function LeadDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const { error: pageError } = await searchParams;
  const ctx = await requireOrg();
  const supabase = await createClient();
  const { data: lead } = await supabase.from("leads").select("*").eq("id", id).eq("organization_id", ctx.organization.id).maybeSingle();
  if (!lead) notFound();

  async function deleteLead() {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const supabase = await createClient();
    const { error } = await supabase.from("leads").delete().eq("id", id).eq("organization_id", ctx.organization.id);
    if (error) redirect(`/leads/${id}?error=${encodeURIComponent(error.message)}`);
    revalidatePath("/leads");
    redirect("/leads");
  }

  async function convertLead(): Promise<void> {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) redirect(`/leads/${id}`);
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("convert_lead", {
      p_lead_id: id,
      p_create_account: true,
      p_create_deal: true,
      p_deal_name: null,
      p_deal_amount: 0,
      p_account_id: null,
    });
    if (error) redirect(`/leads/${id}?error=${encodeURIComponent(error.message)}`);
    revalidatePath("/leads");
    revalidatePath(`/leads/${id}`);
    const contactId = (data as { contact_id?: string } | null)?.contact_id;
    if (contactId) redirect(`/contacts/${contactId}`);
    redirect(`/leads/${id}`);
  }

  const l = lead as Record<string, unknown>;
  return (
    <div>
      <PageHeader
        title={`${l.first_name} ${l.last_name}`}
        description={String(l.company || 'Lead')}
        action={
          <div className="flex gap-2">
            {canWrite(ctx.role) && !l.is_converted && (
              <form action={convertLead}><Button type="submit">Convert lead</Button></form>
            )}
            {canWrite(ctx.role) && <Link href={`/leads/${id}/edit`}><Button variant="outline">Edit</Button></Link>}
            {canWrite(ctx.role) && <DeleteButton action={deleteLead} />}
          </div>
        }
      />
      {pageError ? <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{String(pageError)}</div> : null}
      {Boolean(l.is_converted) && (
        <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Converted on {formatDateTime(String(l.converted_at || ''))}.
          {typeof l.converted_contact_id === 'string' && <> <Link className="underline" href={`/contacts/${l.converted_contact_id}`}>View contact</Link>.</>}
          {typeof l.converted_account_id === 'string' && <> <Link className="underline ml-2" href={`/accounts/${l.converted_account_id}`}>View account</Link>.</>}
          {typeof l.converted_deal_id === 'string' && <> <Link className="underline ml-2" href={`/deals/${l.converted_deal_id}`}>View deal</Link>.</>}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Lead details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Status" value={<Badge variant={l.status === 'converted' ? 'success' : 'muted'}>{titleCase(String(l.status || 'new'))}</Badge>} />
            <Field label="Owner" value={l.owner_id ? "Assigned" : "Unassigned"} />
            <Field label="Email" value={l.email as string | null} />
            <Field label="Phone" value={l.phone as string | null} />
            <Field label="Mobile" value={l.mobile as string | null} />
            <Field label="Website" value={l.website as string | null} />
            <Field label="Job title" value={l.job_title as string | null} />
            <Field label="Industry" value={l.industry as string | null} />
            <Field label="Lead source" value={l.lead_source as string | null} />
            <Field label="Rating" value={l.rating as string | null} />
            <Field label="City" value={l.city as string | null} />
            <Field label="Country" value={l.country as string | null} />
            <div className="sm:col-span-2"><Field label="Description" value={l.description as string | null} /></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Timeline</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div><div className="text-muted-foreground">Created</div><div>{formatDateTime(String(l.created_at || ''))}</div></div>
            <div><div className="text-muted-foreground">Last updated</div><div>{formatDateTime(String(l.updated_at || ''))}</div></div>
            <p className="text-muted-foreground">Full activity timeline is tracked in Activities/Notes for this record.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return <div><div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div><div className="mt-1 text-sm text-slate-900">{value || "—"}</div></div>;
}
