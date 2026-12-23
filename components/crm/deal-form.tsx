"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import type { Deal, PipelineStage } from "@/types";

type State = { error?: string };
export function DealForm({ action, initial, stages, submitLabel = "Save deal" }: { action: (prev: State, formData: FormData) => Promise<State>; initial?: Partial<Deal>; stages: PipelineStage[]; submitLabel?: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-6">
      {state.error && <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="name">Deal name *</Label><Input id="name" name="name" required defaultValue={initial?.name ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="amount">Amount</Label><Input id="amount" name="amount" type="number" min="0" step="0.01" defaultValue={initial?.amount ?? 0} /></div>
        <div className="space-y-1.5"><Label htmlFor="close_date">Close date</Label><Input id="close_date" name="close_date" type="date" defaultValue={initial?.close_date ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="stage_id">Stage</Label>
          <Select id="stage_id" name="stage_id" defaultValue={initial?.stage_id ?? ""}>
            <option value="">Select stage</option>
            {stages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        </div>
        <div className="space-y-1.5"><Label htmlFor="probability">Probability (%)</Label><Input id="probability" name="probability" type="number" min="0" max="100" defaultValue={initial?.probability ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="deal_type">Deal type</Label><Input id="deal_type" name="deal_type" defaultValue={initial?.deal_type ?? ""} /></div>
        <div className="space-y-1.5"><Label htmlFor="lead_source">Lead source</Label><Input id="lead_source" name="lead_source" defaultValue={initial?.lead_source ?? ""} /></div>
      </div>
      <div className="space-y-1.5"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" defaultValue={initial?.description ?? ""} /></div>
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : submitLabel}</Button>
    </form>
  );
}
