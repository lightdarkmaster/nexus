"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import type { Lead } from "@/types";

type State = { error?: string };

export function LeadForm({ action, initial, submitLabel = "Save lead" }: { action: (prev: State, formData: FormData) => Promise<State>; initial?: Partial<Lead>; submitLabel?: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-6">
      {state.error && <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="first_name">First name *</Label><Input id="first_name" name="first_name" required defaultValue={initial?.first_name ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="last_name">Last name *</Label><Input id="last_name" name="last_name" required defaultValue={initial?.last_name ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="company">Company</Label><Input id="company" name="company" defaultValue={initial?.company ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="job_title">Job title</Label><Input id="job_title" name="job_title" defaultValue={initial?.job_title ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" defaultValue={initial?.email ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" defaultValue={initial?.phone ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="mobile">Mobile</Label><Input id="mobile" name="mobile" defaultValue={initial?.mobile ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="website">Website</Label><Input id="website" name="website" placeholder="https://" defaultValue={initial?.website ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="lead_source">Lead source</Label>
          <Select id="lead_source" name="lead_source" defaultValue={initial?.lead_source ?? ""}>
            <option value="">Select source</option>
            {["Website","Facebook","Instagram","LinkedIn","Referral","Email Campaign","Phone Inquiry","Advertisement","Walk-in","Other"].map(s => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
        <div className="space-y-1.5"><Label htmlFor="status">Status</Label>
          <Select id="status" name="status" defaultValue={initial?.status ?? "new"}>
            {["new","contacted","qualified","unqualified","nurturing","converted"].map(s => <option key={s} value={s}>{s.replace("_"," ")}</option>)}
          </Select>
        </div>
        <div className="space-y-1.5"><Label htmlFor="industry">Industry</Label><Input id="industry" name="industry" defaultValue={initial?.industry ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="rating">Rating</Label>
          <Select id="rating" name="rating" defaultValue={initial?.rating ?? ""}><option value="">None</option><option value="hot">Hot</option><option value="warm">Warm</option><option value="cold">Cold</option></Select>
        </div>
        <div className="space-y-1.5"><Label htmlFor="city">City</Label><Input id="city" name="city" defaultValue={initial?.city ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="state">State/Province</Label><Input id="state" name="state" defaultValue={initial?.state ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="country">Country</Label><Input id="country" name="country" defaultValue={initial?.country ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="annual_revenue">Annual revenue</Label><Input id="annual_revenue" name="annual_revenue" type="number" min="0" defaultValue={initial?.annual_revenue ?? ""} /></div>
      </div>
      <div className="space-y-1.5"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" defaultValue={initial?.description ?? ""} /></div>
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>{pending ? "Saving..." : submitLabel}</Button>
      </div>
    </form>
  );
}
