import { z } from "zod";
import {
  BARANGAYS,
  BUDGET_UNIT_VALUES,
  CATEGORY_VALUES,
  DISPUTE_RESOLUTION_VALUES,
  JOB_TYPE_VALUES,
  REPORT_STATUS_VALUES,
  REPORT_TARGET_VALUES,
  ROLE_VALUES,
  VERIFICATION_KIND_VALUES,
} from "./constants";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || null);

const httpUrl = z
  .url()
  .refine((value) => /^https?:\/\//i.test(value), "Use an http(s) URL.");

const optionalUrl = z
  .union([z.literal(""), httpUrl])
  .optional()
  .transform((value) => value || null);

const skills = z
  .string()
  .optional()
  .transform((value) => {
    if (!value) return [];
    return [
      ...new Set(
        value
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      ),
    ].slice(0, 10);
  });

const deadline = z
  .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)])
  .optional()
  .transform((value) => value || null);

export const signInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.email("Enter a valid email address."),
  password: z
    .string()
    .min(6, "Use at least 6 characters.")
    .max(72, "Use 72 characters or fewer."),
  role: z.enum(ROLE_VALUES),
  barangay: z.enum(BARANGAYS),
});

export const postJobSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Use at least 4 characters.")
    .max(120, "Use 120 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(20, "Describe the job in at least 20 characters.")
    .max(5000, "Use 5000 characters or fewer."),
  category: z.enum(CATEGORY_VALUES),
  job_type: z.enum(JOB_TYPE_VALUES),
  budget: z.coerce
    .number()
    .min(0, "Budget must be zero or more.")
    .max(1_000_000, "Budget is too large."),
  budget_unit: z.enum(BUDGET_UNIT_VALUES),
  barangay: z.enum(BARANGAYS),
  location_text: optionalText,
  schedule: optionalText,
  deadline,
  skills,
  image_url: optionalUrl,
  is_remote: z.boolean(),
});

export const applySchema = z.object({
  proposal: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(2000, "Use 2000 characters or fewer."),
  proposed_price: z.coerce
    .number()
    .min(0, "Proposed price must be zero or more.")
    .max(1_000_000, "Proposed price is too large."),
  estimated_time: optionalText,
});

export const profileSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(80, "Use 80 characters or fewer."),
  bio: z
    .string()
    .trim()
    .max(500, "Use 500 characters or fewer.")
    .optional()
    .transform((value) => value || null),
  barangay: z.enum(BARANGAYS),
  university: optionalText,
  course: optionalText,
  year_level: optionalText,
  skills,
  avatar_url: optionalUrl,
});

export const verificationSchema = z.object({
  kind: z.enum(VERIFICATION_KIND_VALUES),
  id_number: z
    .string()
    .trim()
    .min(3, "Enter your ID or permit number.")
    .max(40, "Use 40 characters or fewer."),
  document_url: optionalUrl,
});

export const reportSchema = z.object({
  target_type: z.enum(REPORT_TARGET_VALUES),
  target_id: z.uuid("Choose a valid item to report."),
  reason: z
    .string()
    .trim()
    .min(10, "Describe the issue in at least 10 characters.")
    .max(1000, "Use 1000 characters or fewer."),
});

export const rejectVerificationSchema = z.object({
  request_id: z.uuid(),
  notes: z
    .string()
    .trim()
    .min(3, "Tell the member what needs fixing.")
    .max(1000, "Use 1000 characters or fewer."),
});

export const resolveDisputeSchema = z.object({
  dispute_id: z.uuid(),
  resolution: z.enum(DISPUTE_RESOLUTION_VALUES),
});

export const resolveReportSchema = z.object({
  report_id: z.uuid(),
  status: z.enum(REPORT_STATUS_VALUES).refine((value) => value !== "open", {
    message: "Choose a resolution status.",
  }),
});

export { httpUrl };

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type PostJobInput = z.infer<typeof postJobSchema>;
export type ApplyInput = z.infer<typeof applySchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type VerificationInput = z.infer<typeof verificationSchema>;
