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

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireOrg();
  const supabase = await createClient();
  const { data: contact } = await supabase.from("contacts").select("*, accounts(name)").eq("id", id).eq("organization_id", ctx.organization.id).maybeSingle();
  if (!contact) notFound();

  async function deleteContact() {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const supabase = await createClient();
    const { error } = await supabase.from("contacts").delete().eq("id", id).eq("organization_id", ctx.organization.id);
    if (error) return { error: error.message };
    revalidatePath("/contacts");
    redirect("/contacts");
  }

  const c = contact as Record<string, unknown>; const account = c.accounts as { name?: string } | null;
  return (
    <div>
      <PageHeader title={`${c.first_name} ${c.last_name}`} description={String(c.job_title || 'Contact')} action={canWrite(ctx.role) ? <div className="flex gap-2"><Link href={`/contacts/${id}/edit`}><Button variant="outline">Edit</Button></Link><DeleteButton action={deleteContact} /></div> : undefined} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2"><CardHeader><CardTitle>Contact details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Email" value={c.email as string | null} />
            <Field label="Phone" value={c.phone as string | null} />
            <Field label="Mobile" value={c.mobile as string | null} />
            <Field label="Account" value={account?.name && typeof c.account_id === 'string' ? <Link className="text-teal-700 hover:underline" href={`/accounts/${c.account_id}`}>{account.name}</Link> : null} />
            <Field label="Department" value={c.department as string | null} />
            <Field label="City" value={c.mailing_city as string | null} />
            <Field label="State" value={c.mailing_state as string | null} />
            <Field label="Country" value={c.mailing_country as string | null} />
            <div className="sm:col-span-2"><Field label="Description" value={c.description as string | null} /></div>
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Record info</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><div><div className="text-muted-foreground">Created</div><div>{formatDateTime(String(c.created_at || ''))}</div></div><div><div className="text-muted-foreground">Updated</div><div>{formatDateTime(String(c.updated_at || ''))}</div></div></CardContent></Card>
      </div>
    </div>
  );
}
function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return <div><div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div><div className="mt-1 text-sm text-slate-900">{value || "—"}</div></div>;
}
