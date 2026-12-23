import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "@/components/crm/contact-form";
import { contactSchema } from "@/schemas/crm";
import { revalidatePath } from "next/cache";

export default async function NewContactPage() {
  const ctx = await requireOrg();
  if (!canWrite(ctx.role)) redirect("/contacts");
  async function createContact(_prev: { error?: string }, formData: FormData) {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const parsed = contactSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input." };
    const supabase = await createClient();
    const { data, error } = await supabase.from("contacts").insert({ ...parsed.data, organization_id: ctx.organization.id, owner_id: parsed.data.owner_id || ctx.user.id, created_by: ctx.user.id }).select("id").single();
    if (error) return { error: error.message };
    revalidatePath("/contacts");
    redirect(`/contacts/${data.id}`);
  }
  return <div><PageHeader title="New contact" description="Add a contact to your CRM." /><Card><CardContent className="p-6"><ContactForm action={createContact} submitLabel="Create contact" /></CardContent></Card></div>;
}
