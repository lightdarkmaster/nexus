import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { DealForm } from "@/components/crm/deal-form";
import { dealSchema } from "@/schemas/deal";
import { revalidatePath } from "next/cache";

export default async function NewDealPage() {
  const ctx = await requireOrg();
  if (!canWrite(ctx.role)) redirect("/deals");
  const supabase = await createClient();
  const { data: pipeline } = await supabase.from("pipelines").select("id").eq("organization_id", ctx.organization.id).eq("is_default", true).maybeSingle();
  const pipelineId = (pipeline as { id: string } | null)?.id;
  const { data: stages } = pipelineId ? await supabase.from("pipeline_stages").select("id,organization_id,pipeline_id,name,position,probability,stage_type").eq("pipeline_id", pipelineId).order("position") : { data: [] as Array<Record<string, unknown>> };

  async function createDeal(_prev: { error?: string }, formData: FormData) {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const parsed = dealSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input." };
    const supabase = await createClient();
    const stageId = parsed.data.stage_id || null;
    let status: "open" | "won" | "lost" = "open";
    let probability = parsed.data.probability;
    if (stageId) {
      const { data: stage } = await supabase.from("pipeline_stages").select("stage_type,probability,pipeline_id").eq("id", stageId).maybeSingle();
      if (stage) { const st = stage as { stage_type: 'open'|'won'|'lost'; probability: number | null }; status = st.stage_type; if (probability == null) probability = st.probability; }
    }
    const payload = { ...parsed.data, pipeline_id: parsed.data.pipeline_id || pipelineId || null, stage_id: stageId, status, probability, expected_revenue: parsed.data.expected_revenue ?? (Number(parsed.data.amount || 0) * Number(probability ?? 0)) / 100, organization_id: ctx.organization.id, owner_id: parsed.data.owner_id || ctx.user.id, created_by: ctx.user.id };
    const { data, error } = await supabase.from("deals").insert(payload).select("id").single();
    if (error) return { error: error.message };
    revalidatePath("/deals"); redirect(`/deals/${data.id}`);
  }

  return <div><PageHeader title="New deal" description="Create a sales opportunity." /><Card><CardContent className="p-6"><DealForm action={createDeal} stages={(stages ?? []) as never} submitLabel="Create deal" /></CardContent></Card></div>;
}
