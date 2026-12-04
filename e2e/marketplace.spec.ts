import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const service =
  supabaseUrl && serviceKey
    ? createClient(supabaseUrl, serviceKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

let jobId: string | null = null;
let jobTitle: string;

test.describe.configure({ mode: "serial" });

test.describe("marketplace flow", () => {
  test.beforeAll(() => {
    if (!service) {
      throw new Error(
        "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for E2E cleanup.",
      );
    }
    jobTitle = `E2E ${randomUUID().slice(0, 8)} tutoring`;
  });

  test.afterAll(async () => {
    if (!service || !jobId) return;

    const { data: conversations } = await service
      .from("conversations")
      .select("id")
      .eq("job_id", jobId);

    if (conversations && conversations.length > 0) {
      await service
        .from("conversations")
        .delete()
        .in(
          "id",
          conversations.map((conversation) => conversation.id),
        );
    }

    await service.from("jobs").delete().eq("id", jobId);
  });

  test("requester can publish a job", async ({ page }) => {
    await page.goto("/auth/sign-in?next=/post");
    await page.getByRole("button", { name: "Requester demo" }).click();
    await page.waitForURL("**/post");

    await page.getByLabel("Job title").fill(jobTitle);
    await page
      .getByLabel("Description")
      .fill(
        "E2E test job created by Playwright. It exercises publishing, applying, and accepting.",
      );
    await page.getByLabel("Category").selectOption("tutoring");
    await page.getByLabel("Job type").selectOption("gig");
    await page.getByLabel("Skills").fill("Playwright, Testing");
    await page.getByLabel("Barangay").selectOption("Tibanga");
    await page.getByLabel("Budget (PHP)").fill("750");
    await page.getByLabel("Budget unit").selectOption("job");

    await page.getByRole("button", { name: "Publish job" }).click();
    await page.waitForURL(/\/jobs\/[0-9a-f-]{36}$/);

    const match = page.url().match(/\/jobs\/([0-9a-f-]{36})$/);
    expect(match).not.toBeNull();
    jobId = match?.[1] ?? null;

    await expect(
      page.getByRole("heading", { level: 1, name: jobTitle }),
    ).toBeVisible();
    await expect(page.getByText("E2E test job created")).toBeVisible();
  });

  test("student can apply to the new job", async ({ page }) => {
    expect(jobId).not.toBeNull();

    await page.goto(`/auth/sign-in?next=${encodeURIComponent(`/jobs/${jobId}`)}`);
    await page.getByRole("button", { name: "Student demo" }).click();
    await page.waitForURL(`**/jobs/${jobId}`);

    await page
      .getByLabel("Proposal")
      .fill(
        "I can tutor this subject and have two years of peer tutoring experience.",
      );
    await page.getByLabel("Your price (PHP)").fill("700");
    await page.getByLabel("Estimated time").fill("2 sessions");
    await page.getByRole("button", { name: "Submit proposal" }).click();

    await page.waitForURL(`**/jobs/${jobId}?applied=1`);
    await expect(page.getByText("Application submitted.")).toBeVisible();

    const { data: application } = await service!
      .from("applications")
      .select("id,status")
      .eq("job_id", jobId)
      .maybeSingle();
    expect(application?.status).toBe("pending");
  });

  test("requester can accept the application", async ({ page }) => {
    expect(jobId).not.toBeNull();

    await page.goto(
      `/auth/sign-in?next=${encodeURIComponent("/profile?tab=jobs")}`,
    );
    await page.getByRole("button", { name: "Requester demo" }).click();
    await page.waitForURL("**/profile?tab=jobs");

    const card = page
      .locator("div.rounded-2xl")
      .filter({ hasText: jobTitle })
      .filter({ has: page.getByRole("button", { name: "Accept and create agreement" }) })
      .first();

    await expect(card).toBeVisible();
    await card
      .getByRole("button", { name: "Accept and create agreement" })
      .click();

    await page.waitForURL(/\/agreements\/[0-9a-f-]{36}$/);
    await expect(
      page.getByRole("heading", { level: 1, name: jobTitle }),
    ).toBeVisible();
    await expect(page.getByText("Agreement active")).toBeVisible();
  });
});
