import { z } from "zod";
const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);

export const dealSchema = z.object({
  name: z.string().min(1, "Deal name is required"),
  account_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
  contact_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
  pipeline_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
  stage_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
  amount: z.preprocess((v) => (v === "" || v === undefined || v === null ? 0 : Number(v)), z.number().nonnegative()),
  currency: z.string().default("USD"),
  close_date: z.preprocess(emptyToNull, z.string().nullable()),
  probability: z.preprocess((v) => (v === "" || v === undefined || v === null ? null : Number(v)), z.number().int().min(0).max(100).nullable()),
  expected_revenue: z.preprocess((v) => (v === "" || v === undefined || v === null ? null : Number(v)), z.number().nonnegative().nullable()),
  deal_type: z.preprocess(emptyToNull, z.string().nullable()),
  lead_source: z.preprocess(emptyToNull, z.string().nullable()),
  description: z.preprocess(emptyToNull, z.string().nullable()),
  owner_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
});
export type DealFormValues = z.input<typeof dealSchema>;
export type DealPayload = z.output<typeof dealSchema>;

export const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.preprocess(emptyToNull, z.string().nullable()),
  related_type: z.preprocess(emptyToNull, z.enum(["lead","contact","account","deal"]).nullable()),
  related_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
  assigned_to: z.preprocess(emptyToNull, z.string().uuid().nullable()),
  due_date: z.preprocess(emptyToNull, z.string().nullable()),
  priority: z.enum(["low","normal","high","urgent"]).default("normal"),
  status: z.enum(["not_started","in_progress","completed","deferred","cancelled"]).default("not_started"),
});
export type TaskFormValues = z.input<typeof taskSchema>;
export type TaskPayload = z.output<typeof taskSchema>;
