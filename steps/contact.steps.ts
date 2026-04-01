import { expect } from "@playwright/test";
import { When, Then } from "./fixtures";

When(
  "the user enters name {string}",
  async ({ page, fieldContext }, name: string) => {
    await page.getByLabel("Name").fill(name);

    fieldContext.value = {
      inputLocator: page.getByLabel("Name"),
      errorLocator: page.locator("#name-error"),
    };
  },
);

When(
  "the user enters name {string} and email {string}",
  async ({ page, fieldContext }, name: string, email: string) => {
    await page.getByLabel("Name").fill(name);
    await page.getByLabel("Email").fill(email);

    fieldContext.value = {
      inputLocator: page.getByLabel("Email"),
      errorLocator: page.locator("#email-error"),
    };
  },
);

When(
  "the user enters name {string} and email {string} and subject {string}",
  async (
    { page, fieldContext },
    name: string,
    email: string,
    subject: string,
  ) => {
    await page.getByLabel("Name").fill(name);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Subject").fill(subject);

    fieldContext.value = {
      inputLocator: page.getByLabel("Subject"),
      errorLocator: page.locator("#subject-error"),
    };
  },
);

When(
  "the user enters name {string} and email {string} and subject {string} and message {string}",
  async (
    { page, fieldContext },
    name: string,
    email: string,
    subject: string,
    message: string,
  ) => {
    await page.getByLabel("Name").fill(name);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Subject").fill(subject);
    await page.getByLabel("Message").fill(message);

    fieldContext.value = {
      inputLocator: page.getByLabel("Message"),
      errorLocator: page.locator("#message-error"),
    };
  },
);

When(
  "the user enters name {string} and email {string} and message {string}",
  async (
    { page, fieldContext },
    name: string,
    email: string,
    message: string,
  ) => {
    await page.getByLabel("Name").fill(name);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Message").fill(message);

    fieldContext.value = {
      inputLocator: page.getByLabel("Message"),
      errorLocator: page.locator("#message-error"),
    };
  },
);

When("the user clicks the Send Message button", async ({ page }) => {
  await page.getByRole("button", { name: " Send Message" }).click();
});

Then("no error should be displayed", async ({ fieldContext }) => {
  if (!fieldContext.value) {
    throw new Error(
      "No field context set — ensure a 'When the user enters…' step ran before this assertion.",
    );
  }

  const { errorLocator } = fieldContext.value;
  const errorText = await errorLocator.textContent();
  expect(errorText?.trim() || "").toBe("");
});

Then(
  "the validation message matches {string}",
  async ({ fieldContext }, expectedPattern: string) => {
    if (!fieldContext.value) {
      throw new Error(
        "No field context set — ensure a 'When the user enters…' step ran before this assertion.",
      );
    }

    const { inputLocator } = fieldContext.value;
    const patternBody =
      expectedPattern.startsWith("/") && expectedPattern.endsWith("/")
        ? expectedPattern.slice(1, -1)
        : expectedPattern;

    const validationMessage = await inputLocator.evaluate(
      (el: HTMLInputElement) => el.validationMessage,
    );

    expect(validationMessage).toMatch(new RegExp(patternBody));
  },
);

Then(
  "error message {string} should be displayed",
  async ({ fieldContext }, expectedError: string) => {
    if (!fieldContext.value) {
      throw new Error(
        "No field context set — ensure a 'When the user enters…' step ran before this assertion.",
      );
    }

    const { inputLocator, errorLocator } = fieldContext.value;

    if (expectedError === "No error expected") {
      const errorText = await errorLocator.textContent();
      expect(errorText?.trim() || "").toBe("");
      return;
    }

    const patternBody =
      expectedError.startsWith("/") && expectedError.endsWith("/")
        ? expectedError.slice(1, -1)
        : expectedError;
    const expectedPattern = new RegExp(patternBody);

    const errorText = await errorLocator.textContent();

    if (errorText) {
      await expect(errorLocator).toHaveText(expectedError);
    } else {
      const validationMessage = await inputLocator.evaluate(
        (el: HTMLInputElement) => el.validationMessage,
      );
      expect(validationMessage).toMatch(expectedPattern);
    }
  },
);

Then(
  "the user is redirected to {string}",
  async ({ page }, expectedUrl: string) => {
    await expect(page).toHaveURL(expectedUrl);
  },
);

Then(
  "the email address is {string}",
  async ({ page }, expectedEmail: string) => {
    const emailLink = page.getByRole("link", { name: expectedEmail });
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveAttribute("href", `mailto:${expectedEmail}`);
  },
);

Then(
  "the LinkedIn link points to {string}",
  async ({ page }, expectedUrl: string) => {
    await expect(page.getByLabel("LinkedIn")).toHaveAttribute(
      "href",
      expectedUrl,
    );
  },
);

Then(
  "the GitHub link points to {string}",
  async ({ page }, expectedUrl: string) => {
    await expect(page.getByLabel("GitHub")).toHaveAttribute(
      "href",
      expectedUrl,
    );
  },
);
