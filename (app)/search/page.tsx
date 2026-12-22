import { requireOrg } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent className="space-y-2">{children}</CardContent>
    </Card>
  );
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const ctx = await requireOrg();
  const supabase = await createClient();
  const term = q.trim();
  const orgId = ctx.organization.id;

  async function safe<T>(p: PromiseLike<{ data: T[] | null }>): Promise<T[]> {
    try { const r = await p; return r.data ?? []; } catch { return []; }
  }

  type LeadHit = { id: string; first_name: string; last_name: string; company: string | null; email: string | null };
  type ContactHit = { id: string; first_name: string; last_name: string; email: string | null };
  type AccountHit = { id: string; name: string; industry: string | null };
  type DealHit = { id: string; name: string; amount: number | null };

  const [leads, contacts, accounts, deals] = term ? await Promise.all([
    safe<LeadHit>(supabase.from("leads").select("id,first_name,last_name,company,email").eq("organization_id", orgId).or(`first_name.ilike.%${term}%,last_name.ilike.%${term}%,email.ilike.%${term}%,company.ilike.%${term}%`).limit(10)),
    safe<ContactHit>(supabase.from("contacts").select("id,first_name,last_name,email").eq("organization_id", orgId).or(`first_name.ilike.%${term}%,last_name.ilike.%${term}%,email.ilike.%${term}%`).limit(10)),
    safe<AccountHit>(supabase.from("accounts").select("id,name,industry").eq("organization_id", orgId).or(`name.ilike.%${term}%,industry.ilike.%${term}%`).limit(10)),
    safe<DealHit>(supabase.from("deals").select("id,name,amount").eq("organization_id", orgId).ilike("name", `%${term}%`).limit(10)),
  ]) : [[],[],[],[]] as [LeadHit[], ContactHit[], AccountHit[], DealHit[]];

  return (
    <div>
      <PageHeader title="Search" description={term ? `Results for "${term}"` : "Type a query in the top search bar."} />
      {!term ? <p className="text-sm text-muted-foreground">No query provided.</p> : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Section title="Leads">{leads.length ? leads.map((l) => <Link key={l.id} href={`/leads/${l.id}`} className="block text-sm text-teal-700 hover:underline">{l.first_name} {l.last_name} <span className="text-muted-foreground">{l.company ? `- ${l.company}` : ""}</span></Link>) : <p className="text-sm text-muted-foreground">No matches.</p>}</Section>
          <Section title="Contacts">{contacts.length ? contacts.map((c) => <Link key={c.id} href={`/contacts/${c.id}`} className="block text-sm text-teal-700 hover:underline">{c.first_name} {c.last_name} <span className="text-muted-foreground">{c.email ? `- ${c.email}` : ""}</span></Link>) : <p className="text-sm text-muted-foreground">No matches.</p>}</Section>
          <Section title="Accounts">{accounts.length ? accounts.map((a) => <Link key={a.id} href={`/accounts/${a.id}`} className="block text-sm text-teal-700 hover:underline">{a.name}</Link>) : <p className="text-sm text-muted-foreground">No matches.</p>}</Section>
          <Section title="Deals">{deals.length ? deals.map((d) => <Link key={d.id} href={`/deals/${d.id}`} className="block text-sm text-teal-700 hover:underline">{d.name}</Link>) : <p className="text-sm text-muted-foreground">No matches.</p>}</Section>
        </div>
      )}
    </div>
  );
}
