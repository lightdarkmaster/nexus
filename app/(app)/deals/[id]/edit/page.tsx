import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { DealForm } from "@/components/crm/deal-form";
import { dealSchema } from "@/schemas/deal";
import { revalidatePath } from "next/cache";

export default async function EditDealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireOrg();
  if (!canWrite(ctx.role)) redirect(`/deals/${id}`);
  const supabase = await createClient();
  const { data: deal } = await supabase.from("deals").select("*").eq("id", id).eq("organization_id", ctx.organization.id).maybeSingle();
  if (!deal) notFound();
  const pipelineId = (deal as { pipeline_id: string | null }).pipeline_id;
  const { data: stages } = pipelineId ? await supabase.from("pipeline_stages").select("id,organization_id,pipeline_id,name,position,probability,stage_type").eq("pipeline_id", pipelineId).order("position") : { data: [] as Array<Record<string, unknown>> };

  async function updateDeal(_prev: { error?: string }, formData: FormData) {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const parsed = dealSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input." };
    const supabase = await createClient();
    let status: "open" | "won" | "lost" = (deal as { status: 'open'|'won'|'lost' }).status;
    let probability = parsed.data.probability;
    if (parsed.data.stage_id) {
      const { data: stage } = await supabase.from("pipeline_stages").select("stage_type,probability").eq("id", parsed.data.stage_id).maybeSingle();
      if (stage) { const st = stage as { stage_type: 'open'|'won'|'lost'; probability: number | null }; status = st.stage_type; if (probability == null) probability = st.probability; }
    }
    const payload = { ...parsed.data, status, probability, expected_revenue: parsed.data.expected_revenue ?? (Number(parsed.data.amount || 0) * Number(probability ?? 0)) / 100 };
    const { error } = await supabase.from("deals").update(payload).eq("id", id).eq("organization_id", ctx.organization.id);
    if (error) return { error: error.message };
    revalidatePath("/deals"); revalidatePath(`/deals/${id}`); redirect(`/deals/${id}`);
  }

  return <div><PageHeader title="Edit deal" /><Card><CardContent className="p-6"><DealForm action={updateDeal} initial={deal as never} stages={(stages ?? []) as never} submitLabel="Save changes" /></CardContent></Card></div>;
}
