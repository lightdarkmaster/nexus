import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; message?: string }>;
}) {
  const { error, next, message } = await searchParams;

  async function login(formData: FormData) {
    "use server";
    if (!isSupabaseConfigured()) redirect("/setup");
    const supabase = await createClient();
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      redirect(`/login?error=${encodeURIComponent(error.message)}`);
    }
    redirect(next && next.startsWith("/") ? next : "/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-bold">N</div>
          <h1 className="text-2xl font-semibold text-slate-900">Sign in to Nexus CRM</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage leads, deals, and customer relationships.</p>
        </div>
        <Card>
          <CardHeader><CardTitle>Welcome back</CardTitle></CardHeader>
          <CardContent>
            {error && <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
            {message && <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</div>}
            <form action={login} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required placeholder="you@company.com" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/forgot-password" className="text-xs text-teal-700 hover:underline">Forgot password?</Link>
                </div>
                <Input id="password" name="password" type="password" required placeholder="--------" />
              </div>
              <Button type="submit" className="w-full">Sign in</Button>
            </form>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              No account? <Link href="/register" className="text-teal-700 hover:underline">Create one</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
