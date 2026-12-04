export const CATEGORY_VALUES = [
  "tutoring",
  "home_help",
  "cleaning",
  "tech_support",
  "errands",
  "events",
  "creative",
  "web_software",
  "repairs",
  "other",
] as const;

export type CategoryValue = (typeof CATEGORY_VALUES)[number];

export const CATEGORY_LABELS: Record<CategoryValue, string> = {
  tutoring: "Tutoring",
  home_help: "Home Help",
  cleaning: "Cleaning",
  tech_support: "Tech Support",
  errands: "Errands",
  events: "Events",
  creative: "Creative",
  web_software: "Web & Software",
  repairs: "Repairs",
  other: "Other",
};

export const CATEGORIES = CATEGORY_VALUES.map((value) => ({
  value,
  label: CATEGORY_LABELS[value],
}));

export const BARANGAYS = [
  "Tibanga",
  "Poblacion",
  "Hinaplanon",
  "Santiago",
  "San Miguel",
  "Tubod",
  "Del Carmen",
  "Suarez",
  "Abuno",
  "Bonbonon",
  "Sta. Elena",
  "Bagong Silang",
] as const;

export type BarangayValue = (typeof BARANGAYS)[number];

export const JOB_TYPE_VALUES = ["gig", "part_time", "recurring"] as const;

export type JobTypeValue = (typeof JOB_TYPE_VALUES)[number];

export const JOB_TYPE_LABELS: Record<JobTypeValue, string> = {
  gig: "One-time gig",
  part_time: "Part-time",
  recurring: "Recurring",
};

export const BUDGET_UNIT_VALUES = ["job", "day", "hour", "session"] as const;

export type BudgetUnitValue = (typeof BUDGET_UNIT_VALUES)[number];

export const BUDGET_UNIT_LABELS: Record<BudgetUnitValue, string> = {
  job: "per job",
  day: "per day",
  hour: "per hour",
  session: "per session",
};

export const ROLE_VALUES = [
  "student",
  "job_seeker",
  "freelancer",
  "business",
  "household",
] as const;

export type RoleValue = (typeof ROLE_VALUES)[number];

export const ROLE_LABELS: Record<RoleValue, string> = {
  student: "Student",
  job_seeker: "Job seeker",
  freelancer: "Freelancer",
  business: "Local business",
  household: "Household",
};

export const VERIFICATION_KIND_VALUES = [
  "student_id",
  "business_permit",
] as const;

export type VerificationKindValue = (typeof VERIFICATION_KIND_VALUES)[number];

export const VERIFICATION_KIND_LABELS: Record<VerificationKindValue, string> = {
  student_id: "Student ID",
  business_permit: "Business permit",
};

export const REPORT_TARGET_VALUES = ["job", "profile", "message"] as const;

export type ReportTargetValue = (typeof REPORT_TARGET_VALUES)[number];

export const REPORT_TARGET_LABELS: Record<ReportTargetValue, string> = {
  job: "Job",
  profile: "Profile",
  message: "Message",
};

export const REPORT_STATUS_VALUES = [
  "open",
  "reviewed",
  "dismissed",
  "actioned",
] as const;

export type ReportStatusValue = (typeof REPORT_STATUS_VALUES)[number];

export const REPORT_STATUS_LABELS: Record<ReportStatusValue, string> = {
  open: "Open",
  reviewed: "Reviewed",
  dismissed: "Dismissed",
  actioned: "Actioned",
};

export const DISPUTE_RESOLUTION_VALUES = [
  "release_worker",
  "refund_requester",
  "split",
] as const;

export type DisputeResolutionValue =
  (typeof DISPUTE_RESOLUTION_VALUES)[number];

export const DISPUTE_RESOLUTION_LABELS: Record<
  DisputeResolutionValue,
  string
> = {
  release_worker: "Release to worker",
  refund_requester: "Refund requester",
  split: "Split",
};

export const ADMIN_AUDIT_ACTION_LABELS: Record<string, string> = {
  approve_verification: "Approved verification",
  reject_verification: "Rejected verification",
  resolve_dispute: "Resolved dispute",
  resolve_report: "Resolved report",
};

export const DEMO_ACCOUNTS = [
  {
    key: "student",
    label: "Student demo",
    email: "demo.student@oddjobs.test",
  },
  {
    key: "requester",
    label: "Requester demo",
    email: "demo.household@oddjobs.test",
  },
  {
    key: "admin",
    label: "Admin demo",
    email: "demo.admin@oddjobs.test",
  },
] as const;

export type DemoAccountKey = (typeof DEMO_ACCOUNTS)[number]["key"];

export const DEMO_PASSWORD =
  process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "OddJobsDemo2026!";
