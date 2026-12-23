import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  async function submit(formData: FormData) {
    "use server";
    const password = String(formData.get("password") || "");
    const confirm = String(formData.get("confirm") || "");
    if (password.length < 8) redirect("/reset-password?error=" + encodeURIComponent("Password must be at least 8 characters."));
    if (password !== confirm) redirect("/reset-password?error=" + encodeURIComponent("Passwords do not match."));
    if (!isSupabaseConfigured()) redirect("/setup");
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) redirect(`/reset-password?error=${encodeURIComponent(error.message)}`);
    redirect("/dashboard");
  }
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader><CardTitle>Set a new password</CardTitle></CardHeader>
          <CardContent>
            {error && <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
            <form action={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="password">New password</Label>
                <Input id="password" name="password" type="password" minLength={8} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm">Confirm password</Label>
                <Input id="confirm" name="confirm" type="password" minLength={8} required />
              </div>
              <Button type="submit" className="w-full">Update password</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
