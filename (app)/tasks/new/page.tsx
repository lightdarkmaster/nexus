import { requireOrg, canWrite } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/page";
import { Card, CardContent } from "@/components/ui/card";
import { Label, Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { revalidatePath } from "next/cache";

export default async function NewTaskPage() {
  const ctx = await requireOrg();
  if (!canWrite(ctx.role)) redirect("/tasks");
  async function createTask(formData: FormData) {
    "use server";
    const ctx = await requireOrg();
    if (!canWrite(ctx.role)) return;
    const supabase = await createClient();
    const title = String(formData.get("title") || "").trim();
    if (!title) redirect("/tasks/new?error=Title+is+required");
    await supabase.from("tasks").insert({
      organization_id: ctx.organization.id,
      title,
      description: String(formData.get("description") || "") || null,
      due_date: String(formData.get("due_date") || "") || null,
      priority: String(formData.get("priority") || "normal"),
      status: String(formData.get("status") || "not_started"),
      assigned_to: ctx.user.id,
      created_by: ctx.user.id,
    });
    revalidatePath("/tasks"); redirect("/tasks");
  }
  return (
    <div>
      <PageHeader title="New task" />
      <Card><CardContent className="p-6">
        <form action={createTask} className="space-y-4 max-w-2xl">
          <div className="space-y-1.5"><Label htmlFor="title">Title *</Label><Input id="title" name="title" required /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="due_date">Due date</Label><Input id="due_date" name="due_date" type="date" /></div>
            <div className="space-y-1.5"><Label htmlFor="priority">Priority</Label><Select id="priority" name="priority" defaultValue="normal">{['low','normal','high','urgent'].map(p=><option key={p} value={p}>{p}</option>)}</Select></div>
            <div className="space-y-1.5"><Label htmlFor="status">Status</Label><Select id="status" name="status" defaultValue="not_started">{['not_started','in_progress','completed','deferred','cancelled'].map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}</Select></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" /></div>
          <Button type="submit">Create task</Button>
        </form>
      </CardContent></Card>
    </div>
  );
}
