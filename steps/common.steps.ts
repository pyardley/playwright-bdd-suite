import { expect } from "@playwright/test";
import { Given, Then } from "./fixtures";
import { highlight } from "./demo";

Given(
  "the user is on the {string} page",
  async ({ page }, pageName: string) => {
    const path =
      pageName.toLowerCase() === "home" ? "/" : `/${pageName.toLowerCase()}`;
    await page.goto(path);
  },
);

Then("all the article links work", async ({ page }) => {
  const articles = page.locator("article");
  const count = await articles.count();

  for (let i = 0; i < count; i++) {
    const currentArticle = articles.nth(i);
    const projectLink = currentArticle.getByRole("link").first();

    const expectedHref = await projectLink.getAttribute("href");

    await highlight(projectLink, page);
    await projectLink.click();

    await expect(page).toHaveURL(new RegExp(`${expectedHref}`));

    await page.goBack();
  }
});

Then(
  "the page title contains {string}",
  async ({ page }, expectedText: string) => {
    const heading = page.getByRole("heading", { name: expectedText });
    await highlight(heading, page, "verify");
    await expect(heading).toBeVisible();
  },
);
