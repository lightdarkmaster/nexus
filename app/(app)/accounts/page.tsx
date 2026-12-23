import { createClient } from "@/lib/supabase/server";
import { requireOrg } from "@/lib/auth";
import { PageHeader, EmptyState } from "@/components/ui/page";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatDate } from "@/utils";

export default async function AccountsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const ctx = await requireOrg();
  const supabase = await createClient();
  let query = supabase.from("accounts").select("id,name,industry,phone,website,created_at").eq("organization_id", ctx.organization.id).order("created_at", { ascending: false }).limit(100);
  if (q) query = query.or(`name.ilike.%${q}%,industry.ilike.%${q}%,website.ilike.%${q}%`);
  const { data: accounts, error } = await query;
  return (
    <div>
      <PageHeader title="Accounts" description="Companies and organizations you do business with." actionLabel="New account" actionHref="/accounts/new" />
      <form className="mb-4 flex gap-3 rounded-xl border border-border bg-white p-4">
        <Input name="q" defaultValue={q || ""} placeholder="Search accounts..." className="max-w-xs" />
        <Button type="submit" variant="outline">Search</Button>
      </form>
      {error && <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error.message}</div>}
      {!accounts?.length ? <EmptyState title="No accounts found" description="Create an account to track companies." actionLabel="New account" actionHref="/accounts/new" /> : (
        <div className="rounded-xl border border-border bg-white"><Table>
          <THead><TR><TH>Name</TH><TH>Industry</TH><TH>Phone</TH><TH>Website</TH><TH>Created</TH></TR></THead>
          <TBody>{(accounts as Array<Record<string, unknown>>).map((a) => (<TR key={String(a.id)}><TD><Link href={`/accounts/${a.id}`} className="font-medium text-slate-900 hover:text-teal-700">{String(a.name)}</Link></TD><TD>{String(a.industry || "—")}</TD><TD>{String(a.phone || "—")}</TD><TD>{String(a.website || "—")}</TD><TD>{formatDate(String(a.created_at || ""))}</TD></TR>))}</TBody>
        </Table></div>
      )}
    </div>
  );
}
