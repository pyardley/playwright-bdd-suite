import { expect } from "@playwright/test";
import { Then } from "./fixtures";
import { highlight } from "./demo";

Then(
  "the home page section {string} {string} link points to {string}",
  async (
    { page },
    sectionNumber: string,
    linkName: string,
    expectedUrl: string,
  ) => {
    const index = parseInt(sectionNumber, 10) - 1;
    const section = page.locator("main > section").nth(index);
    const link = section.getByRole("link", { name: linkName });
    await highlight(link, page, "verify");
    await expect(link).toHaveAttribute("href", expectedUrl);
  },
);
