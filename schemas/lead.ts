import { z } from "zod";

const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);

export const leadSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  company: z.preprocess(emptyToNull, z.string().nullable()),
  email: z.preprocess(emptyToNull, z.string().email("Invalid email").nullable()),
  phone: z.preprocess(emptyToNull, z.string().nullable()),
  mobile: z.preprocess(emptyToNull, z.string().nullable()),
  website: z.preprocess(emptyToNull, z.string().url("Invalid URL").nullable()),
  job_title: z.preprocess(emptyToNull, z.string().nullable()),
  industry: z.preprocess(emptyToNull, z.string().nullable()),
  lead_source: z.preprocess(emptyToNull, z.string().nullable()),
  status: z.enum(["new","contacted","qualified","unqualified","nurturing","converted"]).default("new"),
  rating: z.preprocess(emptyToNull, z.string().nullable()),
  annual_revenue: z.preprocess((v) => (v === "" || v === undefined || v === null ? null : Number(v)), z.number().nonnegative().nullable()),
  employee_count: z.preprocess((v) => (v === "" || v === undefined || v === null ? null : Number(v)), z.number().int().nonnegative().nullable()),
  address: z.preprocess(emptyToNull, z.string().nullable()),
  city: z.preprocess(emptyToNull, z.string().nullable()),
  state: z.preprocess(emptyToNull, z.string().nullable()),
  country: z.preprocess(emptyToNull, z.string().nullable()),
  postal_code: z.preprocess(emptyToNull, z.string().nullable()),
  description: z.preprocess(emptyToNull, z.string().nullable()),
  owner_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
});

export type LeadFormValues = z.input<typeof leadSchema>;
export type LeadPayload = z.output<typeof leadSchema>;
