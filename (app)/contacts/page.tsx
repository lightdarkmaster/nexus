import { createClient } from "@/lib/supabase/server";
import { requireOrg } from "@/lib/auth";
import { PageHeader, EmptyState } from "@/components/ui/page";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDate } from "@/utils";

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const ctx = await requireOrg();
  const supabase = await createClient();
  let query = supabase.from("contacts").select("id,first_name,last_name,email,phone,job_title,created_at").eq("organization_id", ctx.organization.id).order("created_at", { ascending: false }).limit(100);
  if (q) query = query.or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%`);
  const { data: contacts, error } = await query;
  return (
    <div>
      <PageHeader title="Contacts" description="People associated with your accounts and deals." actionLabel="New contact" actionHref="/contacts/new" />
      <form className="mb-4 flex gap-3 rounded-xl border border-border bg-white p-4">
        <Input name="q" defaultValue={q || ""} placeholder="Search contacts..." className="max-w-xs" />
        <Button type="submit" variant="outline">Search</Button>
        <Link href="/api/export/contacts" className="ml-auto"><Button type="button" variant="ghost">Export CSV</Button></Link>
      </form>
      {error && <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error.message}</div>}
      {!contacts?.length ? <EmptyState title="No contacts found" description="Add your first contact." actionLabel="New contact" actionHref="/contacts/new" /> : (
        <div className="rounded-xl border border-border bg-white"><Table>
          <THead><TR><TH>Name</TH><TH>Email</TH><TH>Phone</TH><TH>Title</TH><TH>Created</TH></TR></THead>
          <TBody>{(contacts as Array<Record<string, unknown>>).map((c) => (
            <TR key={String(c.id)}>
              <TD><Link href={`/contacts/${c.id}`} className="font-medium text-slate-900 hover:text-teal-700">{String(c.first_name)} {String(c.last_name)}</Link></TD>
              <TD>{String(c.email || "—")}</TD><TD>{String(c.phone || "—")}</TD><TD>{String(c.job_title || "—")}</TD><TD>{formatDate(String(c.created_at || ""))}</TD>
            </TR>
          ))}</TBody>
        </Table></div>
      )}
    </div>
  );
}
