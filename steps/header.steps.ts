import { expect } from "@playwright/test";
import { Then } from "./fixtures";

Then(
  "the Header {string} link points to {string}",
  async (
    { page, isMobile },
    linkName: string,
    expectedUrl: string,
  ) => {
    if (isMobile && linkName !== "Paul Yardley") {
      await page.locator("#mobile-menu-btn").click();
      const mobileMenu = page.locator("#mobile-menu");
      await expect(mobileMenu).toBeVisible();

      const menuItem = mobileMenu.getByRole("link", { name: linkName });
      await expect(menuItem).toHaveAttribute("href", expectedUrl);
    } else {
      const header = page.locator("header");
      await expect(
        header.getByRole("link", { name: linkName }),
      ).toHaveAttribute("href", expectedUrl);
    }
  },
);

Then("theme defaults to light", async ({ page }) => {
  const html = page.locator("html");
  await page.evaluate(() => localStorage.removeItem("theme"));
  await page.reload();

  const isDark = await html.evaluate((el) => el.classList.contains("dark"));
  expect(typeof isDark).toBe("boolean");
  expect(isDark).toBe(false);
});
