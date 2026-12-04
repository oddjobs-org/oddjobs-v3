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
  if (error) throw new Error(`sign in ${email}: ${error.message}`);
  return { supabase, user: data.user };
}

function pass(name) {
  console.log(`PASS ${name}`);
}

const state = {
  jobId: null,
  conversationIds: [],
};

async function main() {
  const requester = await signIn("demo.household@oddjobs.test");
  const worker = await signIn("demo.student@oddjobs.test");

  const suffix = randomUUID().slice(0, 8);
  const { data: job, error: jobError } = await requester.supabase
    .from("jobs")
    .insert({
      requester_id: requester.user.id,
      title: `Agreement flow test ${suffix}`,
      description:
        "A test job created by the Phase 3 agreement flow check. It should be removed after the run.",
      category: "other",
      budget: 250,
      budget_unit: "job",
      barangay: "Tibanga",
    })
    .select("id")
    .single();
  assert.ifError(jobError);
  state.jobId = job.id;
  pass("requester can create a test job");

  const { data: application, error: applicationError } = await worker.supabase
    .from("applications")
    .insert({
      job_id: job.id,
      applicant_id: worker.user.id,
      proposal:
        "I can complete this test job and provide a sample link for the flow.",
      proposed_price: 250,
      estimated_time: "One day",
    })
    .select("id")
    .single();
  assert.ifError(applicationError);
  pass("worker can apply to the job");

  const { data: agreementId, error: acceptError } = await requester.supabase.rpc(
    "accept_application",
    { p_application_id: application.id },
  );
  assert.ifError(acceptError);
  assert.ok(agreementId);
  pass("requester can accept the application");

  const { data: agreement, error: agreementError } = await worker.supabase
    .from("agreements")
    .select("id,status,worker_id,requester_id")
    .eq("id", agreementId)
    .single();
  assert.ifError(agreementError);
  assert.equal(agreement.status, "active");
  assert.equal(agreement.worker_id, worker.user.id);
  assert.equal(agreement.requester_id, requester.user.id);
  pass("worker can read the created agreement");

  const { data: jobAfterAccept } = await requester.supabase
    .from("jobs")
    .select("status")
    .eq("id", job.id)
    .single();
  assert.equal(jobAfterAccept.status, "in_progress");
  pass("job moves to in_progress");

  const { data: conversation, error: conversationError } = await requester.supabase
    .from("conversations")
    .select("id")
    .eq("job_id", job.id)
    .single();
  assert.ifError(conversationError);
  state.conversationIds.push(conversation.id);
  pass("accepting an application creates a conversation");

  const { error: messageError } = await requester.supabase
    .from("messages")
    .insert({
      conversation_id: conversation.id,
      sender_id: requester.user.id,
      body: "Test message for the agreement flow.",
    })
    .select("id")
    .single();
  assert.ifError(messageError);

  const { error: readError } = await worker.supabase.rpc(
    "mark_messages_read",
    { p_conversation_id: conversation.id },
  );
  assert.ifError(readError);
  pass("participants can message and mark messages read");

  const { data: directConversation, error: directError } =
    await worker.supabase.rpc("create_conversation", {
      p_job_id: null,
      p_other_profile_id: requester.user.id,
    });
  assert.ifError(directError);
  assert.ok(directConversation);
  state.conversationIds.push(directConversation);
  pass("direct conversation can be created without a job");

  const { error: submitError } = await worker.supabase.rpc("submit_work", {
    p_agreement_id: agreementId,
    p_url: "https://example.com/oddjobs-flow-test",
    p_notes: "Test submission for the Phase 3 flow.",
  });
  assert.ifError(submitError);

  const { data: submitted } = await requester.supabase
    .from("agreements")
    .select("status")
    .eq("id", agreementId)
    .single();
  assert.equal(submitted.status, "submitted");
  pass("worker can submit work");

  const { error: approveError } = await requester.supabase.rpc(
    "approve_work",
    { p_agreement_id: agreementId },
  );
  assert.ifError(approveError);

  const { data: approved } = await worker.supabase
    .from("agreements")
    .select("status,payment_status")
    .eq("id", agreementId)
    .single();
  assert.equal(approved.status, "completed");
  assert.equal(approved.payment_status, "released_simulated");
  pass("requester can approve work and mark simulated payment");

  const { error: workerReviewError } = await worker.supabase.rpc(
    "submit_review",
    {
      p_agreement_id: agreementId,
      p_rating: 5,
      p_comment: "Test review from the worker.",
    },
  );
  assert.ifError(workerReviewError);

  const { error: requesterReviewError } = await requester.supabase.rpc(
    "submit_review",
    {
      p_agreement_id: agreementId,
      p_rating: 5,
      p_comment: "Test review from the requester.",
    },
  );
  assert.ifError(requesterReviewError);

  const { data: reviews, error: reviewsError } = await service
    .from("reviews")
    .select("id")
    .eq("agreement_id", agreementId);
  assert.ifError(reviewsError);
  assert.equal(reviews.length, 2);
  pass("both participants can review a completed agreement");

  console.log("Agreement flow passed.");
}

async function cleanup() {
  for (const id of state.conversationIds) {
    await service.from("conversations").delete().eq("id", id);
  }

  if (state.jobId) {
    await service.from("jobs").delete().eq("id", state.jobId);
  }

  const { data: worker } = await service
    .from("profiles")
    .select("id")
    .eq("handle", "demo-student")
    .single();
  const { data: requester } = await service
    .from("profiles")
    .select("id")
    .eq("handle", "demo-maria")
    .single();

  if (worker) {
    await service
      .from("profiles")
      .update({ completed_jobs: 1, rating_avg: 5, rating_count: 1 })
      .eq("id", worker.id);
  }
  if (requester) {
    await service
      .from("profiles")
      .update({ completed_jobs: 0, rating_avg: 5, rating_count: 1 })
      .eq("id", requester.id);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanup();
  });
