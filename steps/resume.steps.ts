import { expect } from "@playwright/test";
import { When, Then } from "./fixtures";
import { highlight } from "./demo";

When(
  "the user clicks the {string} link",
  async ({ page, lastDownload }, linkName: string) => {
    const downloadPromise = page.waitForEvent("download");

    const link = page.getByRole("link", { name: new RegExp(linkName, "i") });
    await highlight(link, page);
    await link.click();

    lastDownload.value = await downloadPromise;
  },
);

Then(
  "the resume file should be downloaded successfully",
  async ({ lastDownload }) => {
    const download = lastDownload.value;

    expect(download).toBeDefined();

    const fileName = download!.suggestedFilename();
    expect(fileName).toContain("paul-yardley-cv-2026.pdf");

    const filePath = await download!.path();
    expect(filePath).toBeTruthy();
  },
);
