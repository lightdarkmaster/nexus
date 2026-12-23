"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import type { Contact } from "@/types";

type State = { error?: string };
export function ContactForm({ action, initial, submitLabel = "Save contact" }: { action: (prev: State, formData: FormData) => Promise<State>; initial?: Partial<Contact>; submitLabel?: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-6">
      {state.error && <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="first_name">First name *</Label><Input id="first_name" name="first_name" required defaultValue={initial?.first_name ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="last_name">Last name *</Label><Input id="last_name" name="last_name" required defaultValue={initial?.last_name ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" defaultValue={initial?.email ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" defaultValue={initial?.phone ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="mobile">Mobile</Label><Input id="mobile" name="mobile" defaultValue={initial?.mobile ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="job_title">Job title</Label><Input id="job_title" name="job_title" defaultValue={initial?.job_title ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="department">Department</Label><Input id="department" name="department" defaultValue={initial?.department ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="mailing_city">City</Label><Input id="mailing_city" name="mailing_city" defaultValue={initial?.mailing_city ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="mailing_state">State</Label><Input id="mailing_state" name="mailing_state" defaultValue={initial?.mailing_state ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="mailing_country">Country</Label><Input id="mailing_country" name="mailing_country" defaultValue={initial?.mailing_country ?? ""} /></div>
      </div>
      <div className="space-y-1.5"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" defaultValue={initial?.description ?? ""} /></div>
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : submitLabel}</Button>
    </form>
  );
}
