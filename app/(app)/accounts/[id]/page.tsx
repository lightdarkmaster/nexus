import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDateTime } from "@/utils";
import { DeleteButton } from "@/components/crm/delete-button";
import { revalidatePath } from "next/cache";

export default async function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireOrg();
  const supabase = await createClient();
  const { data: account } = await supabase.from("accounts").select("*").eq("id", id).eq("organization_id", ctx.organization.id).maybeSingle();
  if (!account) notFound();
  const { data: contacts } = await supabase.from("contacts").select("id,first_name,last_name,email").eq("account_id", id).eq("organization_id", ctx.organization.id).limit(10);
  const { data: deals } = await supabase.from("deals").select("id,name,amount,status").eq("account_id", id).eq("organization_id", ctx.organization.id).limit(10);

  async function deleteAccount() {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const supabase = await createClient();
    const { error } = await supabase.from("accounts").delete().eq("id", id).eq("organization_id", ctx.organization.id);
    if (error) return { error: error.message };
    revalidatePath("/accounts"); redirect("/accounts");
  }

  const a = account as Record<string, unknown>; 
  return (
    <div>
      <PageHeader title={String(a.name ?? 'Account')} description={String(a.industry || 'Account')} action={canWrite(ctx.role) ? <div className="flex gap-2"><Link href={`/accounts/${id}/edit`}><Button variant="outline">Edit</Button></Link><DeleteButton action={deleteAccount} /></div> : undefined} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2"><CardHeader><CardTitle>Account details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Type" value={a.account_type as string | null} /><Field label="Industry" value={a.industry as string | null} />
            <Field label="Website" value={a.website as string | null} /><Field label="Phone" value={a.phone as string | null} />
            <Field label="Email" value={a.email as string | null} /><Field label="Employees" value={a.employee_count as number | null} />
            <Field label="City" value={a.billing_city as string | null} /><Field label="Country" value={a.billing_country as string | null} />
            <div className="sm:col-span-2"><Field label="Description" value={a.description as string | null} /></div>
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Record info</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><div><div className="text-muted-foreground">Created</div><div>{formatDateTime(String(a.created_at || ''))}</div></div><div><div className="text-muted-foreground">Updated</div><div>{formatDateTime(String(a.updated_at || ''))}</div></div></CardContent></Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Contacts</CardTitle></CardHeader><CardContent className="space-y-2">{((contacts ?? []) as Array<Record<string, unknown>>).length === 0 ? <p className="text-sm text-muted-foreground">No contacts linked.</p> : ((contacts ?? []) as Array<Record<string, unknown>>).map((c) => <Link key={String(c.id)} href={`/contacts/${String(c.id)}`} className="block text-sm text-teal-700 hover:underline">{String(c.first_name)} {String(c.last_name)}</Link>)}</CardContent></Card>
        <Card><CardHeader><CardTitle>Deals</CardTitle></CardHeader><CardContent className="space-y-2">{((deals ?? []) as Array<Record<string, unknown>>).length === 0 ? <p className="text-sm text-muted-foreground">No deals linked.</p> : ((deals ?? []) as Array<Record<string, unknown>>).map((d) => <Link key={String(d.id)} href={`/deals/${String(d.id)}`} className="block text-sm text-teal-700 hover:underline">{String(d.name)} <span className="text-muted-foreground">({String(d.status)})</span></Link>)}</CardContent></Card>
      </div>
    </div>
  );
}
function Field({ label, value }: { label: string; value: React.ReactNode }) { return <div><div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div><div className="mt-1 text-sm text-slate-900">{value ?? "—"}</div></div>; }
