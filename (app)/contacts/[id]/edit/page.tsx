import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "@/components/crm/contact-form";
import { contactSchema } from "@/schemas/crm";
import { revalidatePath } from "next/cache";

export default async function EditContactPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireOrg();
  if (!canWrite(ctx.role)) redirect(`/contacts/${id}`);
  const supabase = await createClient();
  const { data: contact } = await supabase.from("contacts").select("*").eq("id", id).eq("organization_id", ctx.organization.id).maybeSingle();
  if (!contact) notFound();
  async function updateContact(_prev: { error?: string }, formData: FormData) {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return { error: "No permission." };
    const parsed = contactSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || "Invalid input." };
    const supabase = await createClient();
    const { error } = await supabase.from("contacts").update(parsed.data).eq("id", id).eq("organization_id", ctx.organization.id);
    if (error) return { error: error.message };
    revalidatePath("/contacts"); revalidatePath(`/contacts/${id}`); redirect(`/contacts/${id}`);
  }
  return <div><PageHeader title="Edit contact" /><Card><CardContent className="p-6"><ContactForm action={updateContact} initial={contact as never} submitLabel="Save changes" /></CardContent></Card></div>;
}
