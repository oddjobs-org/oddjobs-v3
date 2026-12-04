import { expect, test } from "@playwright/test";

test.describe("admin moderation", () => {
  test("admin sees verification, dispute, report, and audit surfaces", async ({
    page,
  }) => {
    await page.goto("/auth/sign-in?next=/admin");
    await page.getByRole("button", { name: "Admin demo" }).click();
    await page.waitForURL("**/admin");

    await expect(
      page.getByRole("heading", { name: "Admin dashboard" }),
    ).toBeVisible();
    await expect(page.getByText("Pending verifications")).toBeVisible();
    await expect(page.getByText("Open disputes").first()).toBeVisible();
    await expect(page.getByText("Open reports").first()).toBeVisible();
    await expect(page.getByText("Pending review").first()).toBeVisible();

    await page.getByRole("link", { name: /Disputes/ }).click();
    await page.waitForURL("**/admin?tab=disputes");
    await expect(page.getByText("Open dispute").first()).toBeVisible();
    await expect(page.getByText("Resolve dispute")).toBeVisible();

    await page.getByRole("link", { name: /Reports/ }).click();
    await page.waitForURL("**/admin?tab=reports");
    await expect(page.getByText("Open report").first()).toBeVisible();
    await expect(page.getByText("Save outcome")).toBeVisible();

    await page.getByRole("link", { name: "Audit log" }).click();
    await page.waitForURL("**/admin?tab=audit");
    await expect(
      page.getByRole("heading", { name: "Admin dashboard" }),
    ).toBeVisible();
    await expect(
      page.getByText(/No moderation actions recorded yet|Recorded/).first(),
    ).toBeVisible();
  });
});
