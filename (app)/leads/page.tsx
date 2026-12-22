import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireOrg } from "@/lib/auth";
import { PageHeader, EmptyState } from "@/components/ui/page";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate, titleCase } from "@/utils";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q, status } = await searchParams;
  const ctx = await requireOrg();
  const supabase = await createClient();

  let query = supabase.from("leads").select("id,first_name,last_name,company,email,phone,status,lead_source,created_at,owner_id")
    .eq("organization_id", ctx.organization.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (q) query = query.or(`first_name.ilike.%${q}%,last_name.ilike.%${q}%,email.ilike.%${q}%,company.ilike.%${q}%`);
  if (status) query = query.eq("status", status);
  const { data: leads, error } = await query;

  return (
    <div>
      <PageHeader title="Leads" description="Capture, qualify, and convert leads into customers." actionLabel="New lead" actionHref="/leads/new" />
      <form className="mb-4 flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row">
        <Input name="q" defaultValue={q || ""} placeholder="Search name, email, company..." className="sm:max-w-xs" />
        <Select name="status" defaultValue={status || ""} className="sm:max-w-[180px]">
          <option value="">All statuses</option>
          {['new','contacted','qualified','unqualified','nurturing','converted'].map(s => <option key={s} value={s}>{titleCase(s)}</option>)}
        </Select>
        <Button type="submit" variant="outline">Filter</Button>
        <Link href="/api/export/leads" className="sm:ml-auto"><Button type="button" variant="ghost">Export CSV</Button></Link>
      </form>
      {error && <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error.message}</div>}
      {!leads || leads.length === 0 ? (
        <EmptyState title="No leads found" description="Create a lead or adjust your filters." actionLabel="New lead" actionHref="/leads/new" />
      ) : (
        <div className="rounded-xl border border-border bg-white">
          <Table>
            <THead><TR>
              <TH>Name</TH><TH>Company</TH><TH>Email</TH><TH>Phone</TH><TH>Status</TH><TH>Source</TH><TH>Created</TH>
            </TR></THead>
            <TBody>
              {(leads as Array<Record<string, unknown>>).map((l) => (
                <TR key={String(l.id)}>
                  <TD><Link href={`/leads/${l.id}`} className="font-medium text-slate-900 hover:text-teal-700">{String(l.first_name)} {String(l.last_name)}</Link></TD>
                  <TD>{String(l.company || "—")}</TD>
                  <TD>{String(l.email || "—")}</TD>
                  <TD>{String(l.phone || "—")}</TD>
                  <TD><Badge variant={l.status === 'converted' ? 'success' : l.status === 'qualified' ? 'default' : l.status === 'unqualified' ? 'danger' : 'muted'}>{titleCase(String(l.status || 'new'))}</Badge></TD>
                  <TD>{String(l.lead_source || "—")}</TD>
                  <TD>{formatDate(String(l.created_at || ''))}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      )}
    </div>
  );
}
