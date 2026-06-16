import { expect } from "@playwright/test";
import { Then } from "./fixtures";
import { highlight } from "./demo";

Then(
  "the Footer {string} link points to {string}",
  async ({ page }, linkName: string, expectedUrl: string) => {
    const footer = page.locator("footer");
    const link = footer.getByRole("link", { name: linkName });
    await highlight(link, page, "verify");
    await expect(link).toHaveAttribute("href", expectedUrl);
  },
);
