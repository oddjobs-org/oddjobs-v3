import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const demoPassword = process.env.DEMO_PASSWORD ?? "OddJobsDemo2026!";

if (!url || !publishableKey || !serviceKey) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL, a publishable key, and SUPABASE_SERVICE_ROLE_KEY are required.",
  );
}

const service = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function client() {
  return createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function signIn(email) {
  const supabase = client();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: demoPassword,
  });

  if (error) {
    throw new Error(`sign in ${email}: ${error.message}`);
  }

  return { supabase, user: data.user };
}

function pass(name) {
  console.log(`PASS ${name}`);
}

const cleanup = {
  jobIds: [],
  applicationIds: [],
  messageIds: [],
  verificationIds: [],
  reportIds: [],
  auditTargetIds: [],
  profileRestores: [],
  conversationRestores: [],
};

async function main() {
  const anon = client();
  const student = await signIn("demo.student@oddjobs.test");
  const household = await signIn("demo.household@oddjobs.test");
  const admin = await signIn("demo.admin@oddjobs.test");

  const studentId = student.user.id;
  const householdId = household.user.id;

  const { data: seededJobs, error: jobsError } = await anon
    .from("jobs")
    .select("id,title")
    .limit(5);

  assert.ifError(jobsError);
  assert.ok(seededJobs.length > 0, "anon should read seeded jobs");
  pass("anon can read public jobs");

  const { error: anonInsertError } = await anon.from("jobs").insert({
    requester_id: studentId,
    title: "Anon RLS test job",
    description: "This insert must be rejected for an anonymous client.",
    category: "other",
    budget: 100,
    budget_unit: "job",
    barangay: "Tibanga",
  });
  assert.ok(anonInsertError, "anon insert should fail");
  pass("anon cannot insert jobs");

  const { data: ownJob, error: ownJobError } = await student.supabase
    .from("jobs")
    .insert({
      requester_id: studentId,
      title: "RLS test job for student",
      description:
        "A deterministic RLS test job created by the demo student account.",
      category: "other",
      budget: 100,
      budget_unit: "job",
      barangay: "Tibanga",
      skills: ["Testing"],
    })
    .select("id")
    .single();
  assert.ifError(ownJobError);
  const testJobId = ownJob.id;
  cleanup.jobIds.push(testJobId);
  pass("student can insert a job they own");

  const { error: otherJobError } = await student.supabase.from("jobs").insert({
    requester_id: householdId,
    title: "RLS test job for someone else",
    description:
      "This insert must be rejected because the requester is another user.",
    category: "other",
    budget: 100,
    budget_unit: "job",
    barangay: "Tibanga",
  });
  assert.ok(otherJobError, "inserting for another requester should fail");
  pass("student cannot insert a job for another requester");

  const { data: seededJob } = await anon
    .from("jobs")
    .select("id")
    .eq("status", "open")
    .neq("requester_id", studentId)
    .limit(1)
    .single();

  const { data: updatedOtherJob, error: updateOtherJobError } = await student.supabase
    .from("jobs")
    .update({ title: "Hijacked title" })
    .eq("id", seededJob.id)
    .select("id");
  assert.ok(
    updateOtherJobError || updatedOtherJob.length === 0,
    "student should not update another requester's job",
  );
  pass("student cannot update another requester's job");

  const { data: escalated, error: escalationError } = await student.supabase
    .from("profiles")
    .update({ is_admin: true })
    .eq("id", studentId)
    .select("is_admin");

  assert.ok(
    escalationError || escalated.length === 0,
    "student should not set is_admin",
  );

  const { data: profileAfter } = await service
    .from("profiles")
    .select("is_admin")
    .eq("id", studentId)
    .single();
  assert.equal(profileAfter.is_admin, false);
  pass("student cannot escalate to admin");

  const { data: beforeProfile } = await service
    .from("profiles")
    .select("bio,verification_status,verification_kind")
    .eq("id", studentId)
    .single();

  const { data: savedProfile, error: profileUpdateError } = await student.supabase
    .from("profiles")
    .update({ bio: "RLS test bio update." })
    .eq("id", studentId)
    .select("bio")
    .single();
  assert.ifError(profileUpdateError);
  assert.equal(savedProfile.bio, "RLS test bio update.");
  cleanup.profileRestores.push({ id: studentId, ...beforeProfile });
  pass("student can update their own safe profile fields");

  const { data: ownApplications, error: ownApplicationsError } = await student.supabase
    .from("applications")
    .select("id,applicant_id,job_id");
  assert.ifError(ownApplicationsError);
  assert.ok(
    ownApplications.every((row) => row.applicant_id === studentId),
    "student should only see applications they made",
  );
  pass("student cannot read other users' applications");

  const { data: householdApplications, error: householdApplicationsError } =
    await household.supabase
      .from("applications")
      .select("id,job_id")
      .eq("job_id", "10000000-0000-4000-8000-000000000001");
  assert.ifError(householdApplicationsError);
  assert.ok(
    householdApplications.length > 0,
    "requester should see applications for their job",
  );
  pass("requester can read applications for their job");

  const { data: foreignApplications, error: foreignApplicationsError } =
    await household.supabase
      .from("applications")
      .select("id")
      .eq("job_id", "10000000-0000-4000-8000-000000000003");
  assert.ifError(foreignApplicationsError);
  assert.equal(foreignApplications.length, 0);
  pass("requester cannot read another requester's applications");

  const { data: testApplication, error: applicationError } = await student.supabase
    .from("applications")
    .insert({
      job_id: "10000000-0000-4000-8000-000000000008",
      applicant_id: studentId,
      proposal:
        "I can run this errand tomorrow morning and send a photo receipt.",
      proposed_price: 250,
      estimated_time: "One morning",
    })
    .select("id")
    .single();
  assert.ifError(applicationError);
  cleanup.applicationIds.push(testApplication.id);
  pass("student can apply to an open job they do not own");

  const { error: ownJobApplicationError } = await student.supabase
    .from("applications")
    .insert({
      job_id: testJobId,
      applicant_id: studentId,
      proposal: "This application is to the student's own test job.",
      proposed_price: 100,
      estimated_time: "One day",
    });
  assert.ok(ownJobApplicationError, "applying to own job should fail");
  pass("student cannot apply to their own job");

  const { data: ownMessages, error: ownMessagesError } = await student.supabase
    .from("messages")
    .select("id")
    .eq("conversation_id", "40000000-0000-4000-8000-000000000002");
  assert.ifError(ownMessagesError);
  assert.ok(ownMessages.length > 0);
  pass("participant can read their conversation messages");

  const { data: foreignMessages, error: foreignMessagesError } =
    await student.supabase
      .from("messages")
      .select("id")
      .eq("conversation_id", "40000000-0000-4000-8000-000000000001");
  assert.ifError(foreignMessagesError);
  assert.equal(foreignMessages.length, 0);
  pass("non-participant cannot read another conversation");

  const { error: foreignInsertError } = await student.supabase
    .from("messages")
    .insert({
      conversation_id: "40000000-0000-4000-8000-000000000001",
      sender_id: studentId,
      body: "This message must be rejected.",
    });
  assert.ok(foreignInsertError, "message insert outside conversation should fail");
  pass("non-participant cannot insert into another conversation");

  const { data: beforeConversation } = await service
    .from("conversations")
    .select("last_message_at")
    .eq("id", "40000000-0000-4000-8000-000000000002")
    .single();

  const { data: testMessage, error: messageInsertError } = await student.supabase
    .from("messages")
    .insert({
      conversation_id: "40000000-0000-4000-8000-000000000002",
      sender_id: studentId,
      body: "RLS test message from the participant.",
    })
    .select("id")
    .single();
  assert.ifError(messageInsertError);
  cleanup.messageIds.push(testMessage.id);
  cleanup.conversationRestores.push({
    id: "40000000-0000-4000-8000-000000000002",
    last_message_at: beforeConversation.last_message_at,
  });
  pass("participant can insert a message");

  const { data: adminVisibleMessage, error: adminVisibleMessageError } =
    await admin.supabase
      .from("messages")
      .select("id")
      .eq("id", testMessage.id)
      .maybeSingle();
  assert.ifError(adminVisibleMessageError);
  assert.equal(adminVisibleMessage?.id, testMessage.id);
  pass("admin can read a message for moderation");

  const { data: ownVerification, error: ownVerificationError } =
    await student.supabase
      .from("verification_requests")
      .select("id,profile_id");
  assert.ifError(ownVerificationError);
  assert.ok(
    ownVerification.every((row) => row.profile_id === studentId),
    "student should only see their verification requests",
  );
  pass("student cannot read another user's verification requests");

  const { data: adminVerification, error: adminVerificationError } =
    await admin.supabase.from("verification_requests").select("id,profile_id");
  assert.ifError(adminVerificationError);
  assert.ok(adminVerification.length >= 3);
  pass("admin can read the verification queue");

  const testVerificationId = randomUUID();
  const { error: testVerificationError } = await service
    .from("verification_requests")
    .insert({
      id: testVerificationId,
      profile_id: studentId,
      kind: "student_id",
      id_number: "RLS-TEST-001",
      status: "pending",
    });
  assert.ifError(testVerificationError);
  cleanup.verificationIds.push(testVerificationId);

  const { error: nonAdminVerificationError } = await student.supabase.rpc(
    "approve_verification",
    { p_request_id: testVerificationId },
  );
  assert.ok(nonAdminVerificationError, "non-admin approval should fail");
  pass("non-admin cannot approve verification");

  const { error: adminVerificationRpcError } = await admin.supabase.rpc(
    "approve_verification",
    { p_request_id: testVerificationId },
  );
  assert.ifError(adminVerificationRpcError);
  cleanup.auditTargetIds.push(testVerificationId);
  pass("admin can approve verification");

  const { data: verificationAudit, error: verificationAuditError } =
    await admin.supabase
      .from("admin_audit_log")
      .select("action,target_id,actor_id")
      .eq("target_id", testVerificationId);
  assert.ifError(verificationAuditError);
  assert.equal(verificationAudit.length, 1);
  assert.equal(verificationAudit[0].action, "approve_verification");
  assert.equal(verificationAudit[0].actor_id, admin.user.id);
  pass("admin audit log records verification approval");

  const { data: studentAudit, error: studentAuditError } = await student.supabase
    .from("admin_audit_log")
    .select("id")
    .eq("target_id", testVerificationId);
  assert.ifError(studentAuditError);
  assert.equal(studentAudit.length, 0);
  pass("non-admin cannot read audit log");

  const { data: studentReports, error: studentReportsError } =
    await student.supabase.from("reports").select("id");
  assert.ifError(studentReportsError);
  assert.equal(studentReports.length, 0);
  pass("non-admin cannot read reports");

  const { data: adminReports, error: adminReportsError } = await admin.supabase
    .from("reports")
    .select("id");
  assert.ifError(adminReportsError);
  assert.ok(adminReports.length >= 1);
  pass("admin can read reports");

  const testReportId = randomUUID();
  const { error: reportInsertError } = await service.from("reports").insert({
    id: testReportId,
    reporter_id: studentId,
    target_type: "job",
    target_id: "10000000-0000-4000-8000-000000000010",
    reason: "RLS test report created for the admin resolution path.",
    status: "open",
  });
  assert.ifError(reportInsertError);
  cleanup.reportIds.push(testReportId);

  const { error: nonAdminReportError } = await student.supabase.rpc(
    "resolve_report",
    { p_report_id: testReportId, p_status: "reviewed" },
  );
  assert.ok(nonAdminReportError, "non-admin report resolution should fail");
  pass("non-admin cannot resolve reports");

  const { error: adminReportError } = await admin.supabase.rpc(
    "resolve_report",
    { p_report_id: testReportId, p_status: "reviewed" },
  );
  assert.ifError(adminReportError);
  cleanup.auditTargetIds.push(testReportId);
  pass("admin can resolve reports");

  const { data: reportAudit, error: reportAuditError } = await admin.supabase
    .from("admin_audit_log")
    .select("action,target_id")
    .eq("target_id", testReportId);
  assert.ifError(reportAuditError);
  assert.equal(reportAudit.length, 1);
  assert.equal(reportAudit[0].action, "resolve_report");
  pass("admin audit log records report resolution");

  const { data: disputeRows, error: disputeError } = await admin.supabase
    .from("disputes")
    .select("id")
    .eq("status", "open");
  assert.ifError(disputeError);
  assert.ok(disputeRows.length >= 1);
  pass("admin can read open disputes");

  console.log("All RLS checks passed.");
}

async function cleanupTestData() {
  for (const id of cleanup.auditTargetIds) {
    await service.from("admin_audit_log").delete().eq("target_id", id);
  }
  for (const id of cleanup.messageIds) {
    await service.from("messages").delete().eq("id", id);
  }
  for (const id of cleanup.applicationIds) {
    await service.from("applications").delete().eq("id", id);
  }
  for (const id of cleanup.jobIds) {
    await service.from("jobs").delete().eq("id", id);
  }
  for (const id of cleanup.verificationIds) {
    await service.from("verification_requests").delete().eq("id", id);
  }
  for (const id of cleanup.reportIds) {
    await service.from("reports").delete().eq("id", id);
  }
  for (const restore of cleanup.conversationRestores) {
    await service
      .from("conversations")
      .update({ last_message_at: restore.last_message_at })
      .eq("id", restore.id);
  }
  for (const restore of cleanup.profileRestores) {
    await service
      .from("profiles")
      .update({
        bio: restore.bio,
        verification_status: restore.verification_status,
        verification_kind: restore.verification_kind,
      })
      .eq("id", restore.id);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanupTestData();
  });
