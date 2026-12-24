import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getCurrentContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; name?: string; slug?: string }>;
}) {
  const ctx = await getCurrentContext();
  if (!ctx) redirect("/login");
  if (ctx.membership && ctx.organization) redirect("/dashboard");
  const { error, name: submittedName, slug: submittedSlug } = await searchParams;

  async function createOrg(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const name = String(formData.get("name") || "").trim();
    const slug = String(formData.get("slug") || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const backToForm = (message: string) =>
      redirect(
        `/onboarding?error=${encodeURIComponent(message)}&name=${encodeURIComponent(name)}&slug=${encodeURIComponent(slug)}`,
      );

    if (!name || !slug) backToForm("Organization name and slug are required.");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      redirect("/login?error=" + encodeURIComponent("Your session expired. Please sign in again."));
    }

    const { data, error } = await supabase.rpc("bootstrap_organization", {
      org_name: name,
      org_slug: slug,
    });
    if (error) {
      console.error("[onboarding] bootstrap_organization failed:", error.message);
      if (error.code === "23505") {
        backToForm("That workspace slug is already taken. Please choose another.");
      }
      backToForm(error.message);
    }
    if (!data) backToForm("Failed to create organization.");
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-bold">N</div>
          <h1 className="text-2xl font-semibold text-slate-900">Set up your workspace</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create your organization to start using Nexus CRM.</p>
        </div>
        <Card>
          <CardHeader><CardTitle>Organization details</CardTitle></CardHeader>
          <CardContent>
            {error && <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
            <form action={createOrg} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Organization name</Label>
                <Input id="name" name="name" required defaultValue={submittedName ?? ""} placeholder="Acme Inc." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="slug">Workspace slug</Label>
                <Input id="slug" name="slug" required defaultValue={submittedSlug ?? ""} placeholder="acme" />
                <p className="text-xs text-muted-foreground">Lowercase letters, numbers, and hyphens.</p>
              </div>
              <Button type="submit" className="w-full">Create workspace</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
