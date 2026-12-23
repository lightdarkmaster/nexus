import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { Label, Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { revalidatePath } from "next/cache";

export default async function NewActivityPage() {
  const ctx = await requireOrg();
  if (!canWrite(ctx.role)) redirect("/activities");
  async function createActivity(formData: FormData) {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return;
    const supabase = await createClient();
    const payload = {
      organization_id: ctx.organization.id,
      type: String(formData.get("type") || "task"),
      subject: String(formData.get("subject") || "").trim(),
      description: String(formData.get("description") || "") || null,
      due_date: String(formData.get("due_date") || "") || null,
      priority: String(formData.get("priority") || "normal"),
      status: String(formData.get("status") || "not_started"),
      owner_id: ctx.user.id,
      created_by: ctx.user.id,
    };
    if (!payload.subject) redirect("/activities/new?error=Subject+is+required");
    await supabase.from("activities").insert(payload);
    revalidatePath("/activities");
    redirect("/activities");
  }
  return (
    <div>
      <PageHeader title="New activity" description="Log a call, meeting, email, or follow-up." />
      <Card><CardContent className="p-6">
        <form action={createActivity} className="space-y-4 max-w-2xl">
          <div className="space-y-1.5"><Label htmlFor="subject">Subject *</Label><Input id="subject" name="subject" required /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="type">Type</Label><Select id="type" name="type" defaultValue="call">{["task","call","meeting","email","follow_up"].map(t=><option key={t} value={t}>{t.replace("_"," ")}</option>)}</Select></div>
            <div className="space-y-1.5"><Label htmlFor="status">Status</Label><Select id="status" name="status" defaultValue="not_started">{["not_started","in_progress","completed","deferred","cancelled"].map(s=><option key={s} value={s}>{s.replace("_"," ")}</option>)}</Select></div>
            <div className="space-y-1.5"><Label htmlFor="priority">Priority</Label><Select id="priority" name="priority" defaultValue="normal">{["low","normal","high","urgent"].map(p=><option key={p} value={p}>{p}</option>)}</Select></div>
            <div className="space-y-1.5"><Label htmlFor="due_date">Due date</Label><Input id="due_date" name="due_date" type="datetime-local" /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" /></div>
          <Button type="submit">Save activity</Button>
        </form>
      </CardContent></Card>
    </div>
  );
}
