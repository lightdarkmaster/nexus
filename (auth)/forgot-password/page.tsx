import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const { error, message } = await searchParams;
  async function submit(formData: FormData) {
    "use server";
    if (!isSupabaseConfigured()) redirect("/setup");
    const supabase = await createClient();
    const email = String(formData.get("email") || "");
    const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/reset-password` });
    if (error) redirect(`/forgot-password?error=${encodeURIComponent(error.message)}`);
    redirect(`/forgot-password?message=${encodeURIComponent("If an account exists for that email, a reset link has been sent.")}`);
  }
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader><CardTitle>Reset your password</CardTitle></CardHeader>
          <CardContent>
            {error && <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
            {message && <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</div>}
            <form action={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required />
              </div>
              <Button type="submit" className="w-full">Send reset link</Button>
            </form>
            <p className="mt-4 text-center text-sm"><Link href="/login" className="text-teal-700 hover:underline">Back to sign in</Link></p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
