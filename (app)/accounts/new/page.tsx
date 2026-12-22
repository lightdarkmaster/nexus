import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { AccountForm } from "@/components/crm/account-form";
import { accountSchema } from "@/schemas/crm";
import { revalidatePath } from "next/cache";

export default async function NewAccountPage() {
  const ctx = await requireOrg();
  if (!canWrite(ctx.role)) redirect("/accounts");
  async function createAccount(_prev: { error?: string }, formData: FormData) {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const parsed = accountSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input." };
    const supabase = await createClient();
    const { data, error } = await supabase.from("accounts").insert({ ...parsed.data, organization_id: ctx.organization.id, owner_id: parsed.data.owner_id || ctx.user.id, created_by: ctx.user.id }).select("id").single();
    if (error) return { error: error.message };
    revalidatePath("/accounts"); redirect(`/accounts/${data.id}`);
  }
  return <div><PageHeader title="New account" description="Add a company or organization." /><Card><CardContent className="p-6"><AccountForm action={createAccount} /></CardContent></Card></div>;
}
