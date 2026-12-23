import { z } from "zod";
const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);

export const contactSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  account_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
  email: z.preprocess(emptyToNull, z.string().email("Invalid email").nullable()),
  phone: z.preprocess(emptyToNull, z.string().nullable()),
  mobile: z.preprocess(emptyToNull, z.string().nullable()),
  job_title: z.preprocess(emptyToNull, z.string().nullable()),
  department: z.preprocess(emptyToNull, z.string().nullable()),
  mailing_address: z.preprocess(emptyToNull, z.string().nullable()),
  mailing_city: z.preprocess(emptyToNull, z.string().nullable()),
  mailing_state: z.preprocess(emptyToNull, z.string().nullable()),
  mailing_country: z.preprocess(emptyToNull, z.string().nullable()),
  mailing_postal_code: z.preprocess(emptyToNull, z.string().nullable()),
  description: z.preprocess(emptyToNull, z.string().nullable()),
  owner_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
});
export type ContactFormValues = z.input<typeof contactSchema>;
export type ContactPayload = z.output<typeof contactSchema>;

export const accountSchema = z.object({
  name: z.string().min(1, "Account name is required"),
  account_type: z.preprocess(emptyToNull, z.string().nullable()),
  industry: z.preprocess(emptyToNull, z.string().nullable()),
  website: z.preprocess(emptyToNull, z.string().url("Invalid URL").nullable()),
  phone: z.preprocess(emptyToNull, z.string().nullable()),
  email: z.preprocess(emptyToNull, z.string().email("Invalid email").nullable()),
  annual_revenue: z.preprocess((v) => (v === "" || v === undefined || v === null ? null : Number(v)), z.number().nonnegative().nullable()),
  employee_count: z.preprocess((v) => (v === "" || v === undefined || v === null ? null : Number(v)), z.number().int().nonnegative().nullable()),
  billing_address: z.preprocess(emptyToNull, z.string().nullable()),
  billing_city: z.preprocess(emptyToNull, z.string().nullable()),
  billing_state: z.preprocess(emptyToNull, z.string().nullable()),
  billing_country: z.preprocess(emptyToNull, z.string().nullable()),
  description: z.preprocess(emptyToNull, z.string().nullable()),
  owner_id: z.preprocess(emptyToNull, z.string().uuid().nullable()),
});
export type AccountFormValues = z.input<typeof accountSchema>;
export type AccountPayload = z.output<typeof accountSchema>;
