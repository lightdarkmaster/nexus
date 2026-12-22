import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { LeadForm } from "@/components/crm/lead-form";
import { leadSchema } from "@/schemas/lead";
import { revalidatePath } from "next/cache";

export default async function EditLeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireOrg();
  if (!canWrite(ctx.role)) redirect(`/leads/${id}`);
  const supabase = await createClient();
  const { data: lead } = await supabase.from("leads").select("*").eq("id", id).eq("organization_id", ctx.organization.id).maybeSingle();
  if (!lead) notFound();

  async function updateLead(_prev: { error?: string }, formData: FormData) {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const parsed = leadSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input." };
    const supabase = await createClient();
    const { error } = await supabase.from("leads").update(parsed.data).eq("id", id).eq("organization_id", ctx.organization.id);
    if (error) return { error: error.message };
    revalidatePath("/leads");
    revalidatePath(`/leads/${id}`);
    redirect(`/leads/${id}`);
  }

  return (
    <div>
      <PageHeader title="Edit lead" description="Update lead details." />
      <Card><CardContent className="p-6"><LeadForm action={updateLead} initial={lead as never} submitLabel="Save changes" /></CardContent></Card>
    </div>
  );
}
