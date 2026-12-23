"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import type { Account } from "@/types";
type State = { error?: string };
export function AccountForm({ action, initial, submitLabel = "Save account" }: { action: (prev: State, formData: FormData) => Promise<State>; initial?: Partial<Account>; submitLabel?: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-6">
      {state.error && <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="name">Account name *</Label><Input id="name" name="name" required defaultValue={initial?.name ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="account_type">Type</Label><Input id="account_type" name="account_type" defaultValue={initial?.account_type ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="industry">Industry</Label><Input id="industry" name="industry" defaultValue={initial?.industry ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="website">Website</Label><Input id="website" name="website" placeholder="https://" defaultValue={initial?.website ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" defaultValue={initial?.phone ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" defaultValue={initial?.email ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="annual_revenue">Annual revenue</Label><Input id="annual_revenue" name="annual_revenue" type="number" min="0" defaultValue={initial?.annual_revenue ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="employee_count">Employees</Label><Input id="employee_count" name="employee_count" type="number" min="0" defaultValue={initial?.employee_count ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="billing_city">City</Label><Input id="billing_city" name="billing_city" defaultValue={initial?.billing_city ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="billing_country">Country</Label><Input id="billing_country" name="billing_country" defaultValue={initial?.billing_country ?? ""} /></div>
      </div>
      <div className="space-y-1.5"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" defaultValue={initial?.description ?? ""} /></div>
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : submitLabel}</Button>
    </form>
  );
}
