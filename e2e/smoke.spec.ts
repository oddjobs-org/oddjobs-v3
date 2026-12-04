import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function signInAs(
  page: Page,
  demo: "Student demo" | "Requester demo" | "Admin demo",
  next: string,
) {
  await page.goto(`/auth/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByRole("button", { name: demo }).click();
}

test.describe("public pages and auth", () => {
  test("landing page renders the marketplace story", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Work nearby. Hire locally.",
      }),
    ).toBeVisible();
    await expect(page.getByText(/One local marketplace/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Sign in/i }).first()).toBeVisible();
  });

  test("student can sign in, browse jobs, and open a job", async ({ page }) => {
    await signInAs(page, "Student demo", "/jobs");
    await page.waitForURL("**/jobs");

    await expect(page.getByRole("heading", { name: "Jobs" })).toBeVisible();
    await expect(page.getByText(/open jobs/i)).toBeVisible();

    await page.locator("a[href^='/jobs/']").first().click();
    await page.waitForURL(/\/jobs\/[0-9a-f-]{36}$/);

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Apply for this job")).toBeVisible();
    await expect(page.getByText("Report this job")).toBeVisible();
    await expect(page.getByText("Message requester")).toBeVisible();
  });

  test("student cannot open the admin dashboard", async ({ page }) => {
    await signInAs(page, "Student demo", "/jobs");
    await page.waitForURL("**/jobs");

    await page.goto("/admin");
    await expect(page.getByText("404")).toBeVisible();
    await expect(page.getByText("This page could not be found.")).toBeVisible();
  });

  test("manifest is served", async ({ request }) => {
    const response = await request.get("/manifest.webmanifest");
    expect(response.ok()).toBeTruthy();

    const manifest = await response.json();
    expect(manifest.name).toContain("OddJobs");
    expect(manifest.start_url).toBe("/");
    expect(manifest.icons.length).toBeGreaterThanOrEqual(4);
  });
});
