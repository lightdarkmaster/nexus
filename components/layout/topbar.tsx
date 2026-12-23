"use client";

import { Bell, LogOut, Search, UserCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function Topbar({ title, userName, orgName }: { title: string; userName?: string | null; orgName?: string | null }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border bg-white/90 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-4">
        <div>
          <div className="text-sm font-semibold text-slate-900">{title}</div>
          <div className="text-xs text-muted-foreground">{orgName ?? "Workspace"}</div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <form onSubmit={onSearch} className="hidden md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search leads, contacts, deals..." className="w-72 pl-8" />
          </div>
        </form>
        <button onClick={() => router.push("/notifications")} className="relative rounded-md p-2 text-slate-600 hover:bg-muted" aria-label="Notifications">
          <Bell className="h-5 w-5" />
        </button>
        <div className="hidden items-center gap-2 rounded-md border border-border px-3 py-1.5 sm:flex">
          <UserCircle2 className="h-4 w-4 text-slate-500" />
          <span className="text-sm text-slate-700 max-w-[160px] truncate">{userName ?? "User"}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={signOut} aria-label="Sign out">
          <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
