import { expect } from "@playwright/test";
import { Then } from "./fixtures";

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
    await expect(section.getByRole("link", { name: linkName })).toHaveAttribute(
      "href",
      expectedUrl,
    );
  },
);
