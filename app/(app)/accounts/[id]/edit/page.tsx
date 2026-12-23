import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { AccountForm } from "@/components/crm/account-form";
import { accountSchema } from "@/schemas/crm";
import { revalidatePath } from "next/cache";

export default async function EditAccountPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireOrg();
  if (!canWrite(ctx.role)) redirect(`/accounts/${id}`);
  const supabase = await createClient();
  const { data: account } = await supabase.from("accounts").select("*").eq("id", id).eq("organization_id", ctx.organization.id).maybeSingle();
  if (!account) notFound();
  async function updateAccount(_prev: { error?: string }, formData: FormData) {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const parsed = accountSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input." };
    const supabase = await createClient();
    const { error } = await supabase.from("accounts").update(parsed.data).eq("id", id).eq("organization_id", ctx.organization.id);
    if (error) return { error: error.message };
    revalidatePath("/accounts"); revalidatePath(`/accounts/${id}`); redirect(`/accounts/${id}`);
  }
  return <div><PageHeader title="Edit account" /><Card><CardContent className="p-6"><AccountForm action={updateAccount} initial={account as never} submitLabel="Save changes" /></CardContent></Card></div>;
}
