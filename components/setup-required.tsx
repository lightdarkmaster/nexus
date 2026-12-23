import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SetupRequired() {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = process.env as Record<string, string | undefined>;
  const missing = [
    !NEXT_PUBLIC_SUPABASE_URL ? "NEXT_PUBLIC_SUPABASE_URL" : null,
    !(NEXT_PUBLIC_SUPABASE_ANON_KEY || NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ? "NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)" : null,
  ].filter(Boolean) as string[];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-bold">N</div>
          <h1 className="text-2xl font-semibold text-slate-900">Supabase configuration required</h1>
          <p className="mt-2 text-sm text-muted-foreground">This CRM uses Supabase for auth and data. Add your project credentials to run it locally.</p>
        </div>
        <Card>
          <CardHeader><CardTitle>Missing environment variables</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              {missing.length ? (
                <span>Missing: <span className="font-medium">{missing.join(", ")}</span></span>
              ) : (
                <span>Supabase appears configured. Restart the dev server if you just added env vars.</span>
              )}
            </div>
            <div className="text-sm text-slate-700 space-y-2">
              <p className="font-medium">Quick setup</p>
              <ol className="list-decimal pl-5 space-y-1 text-muted-foreground">
                <li>Create <code className="text-slate-800">.env.local</code> in the project root.</li>
                <li>Set <code className="text-slate-800">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="text-slate-800">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (or <code className="text-slate-800">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>).</li>
                <li>Apply SQL migrations from <code className="text-slate-800">supabase/migrations/</code> to your Supabase database.</li>
                <li>Restart <code className="text-slate-800">npm run dev</code>.</li>
              </ol>
            </div>
            <p className="text-xs text-muted-foreground">No secrets are fabricated. The app will not use mock production data; it requires a real Supabase project.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
