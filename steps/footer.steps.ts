import { expect } from "@playwright/test";
import { Then } from "./fixtures";

Then(
  "the Footer {string} link points to {string}",
  async ({ page }, linkName: string, expectedUrl: string) => {
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: linkName })).toHaveAttribute(
      "href",
      expectedUrl,
    );
  },
);
