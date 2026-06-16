import { expect } from "@playwright/test";
import { When, Then } from "./fixtures";
import { highlight } from "./demo";

When(
  "the user enters name {string}",
  async ({ page, fieldContext }, name: string) => {
    const input = page.getByLabel("Name");
    await highlight(input, page);
    await input.fill(name);

    fieldContext.value = {
      inputLocator: page.getByLabel("Name"),
      errorLocator: page.locator("#name-error"),
    };
  },
);

When(
  "the user enters name {string} and email {string}",
  async ({ page, fieldContext }, name: string, email: string) => {
    const nameInput = page.getByLabel("Name");
    await highlight(nameInput, page);
    await nameInput.fill(name);

    const emailInput = page.getByLabel("Email");
    await highlight(emailInput, page);
    await emailInput.fill(email);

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
    const nameInput = page.getByLabel("Name");
    await highlight(nameInput, page);
    await nameInput.fill(name);

    const emailInput = page.getByLabel("Email");
    await highlight(emailInput, page);
    await emailInput.fill(email);

    const subjectInput = page.getByLabel("Subject");
    await highlight(subjectInput, page);
    await subjectInput.fill(subject);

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
    const nameInput = page.getByLabel("Name");
    await highlight(nameInput, page);
    await nameInput.fill(name);

    const emailInput = page.getByLabel("Email");
    await highlight(emailInput, page);
    await emailInput.fill(email);

    const subjectInput = page.getByLabel("Subject");
    await highlight(subjectInput, page);
    await subjectInput.fill(subject);

    const messageInput = page.getByLabel("Message");
    await highlight(messageInput, page);
    await messageInput.fill(message);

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
    const nameInput = page.getByLabel("Name");
    await highlight(nameInput, page);
    await nameInput.fill(name);

    const emailInput = page.getByLabel("Email");
    await highlight(emailInput, page);
    await emailInput.fill(email);

    const messageInput = page.getByLabel("Message");
    await highlight(messageInput, page);
    await messageInput.fill(message);

    fieldContext.value = {
      inputLocator: page.getByLabel("Message"),
      errorLocator: page.locator("#message-error"),
    };
  },
);

When("the user clicks the Send Message button", async ({ page }) => {
  const button = page.getByRole("button", { name: " Send Message" });
  await highlight(button, page);
  await button.click();
});

Then("no error should be displayed", async ({ fieldContext, page }) => {
  if (!fieldContext.value) {
    throw new Error(
      "No field context set — ensure a 'When the user enters…' step ran before this assertion.",
    );
  }

  const { inputLocator, errorLocator } = fieldContext.value;
  await highlight(inputLocator, page, "verify");
  const errorText = await errorLocator.textContent();
  expect(errorText?.trim() || "").toBe("");
});

Then(
  "the validation message matches {string}",
  async ({ fieldContext, page }, expectedPattern: string) => {
    if (!fieldContext.value) {
      throw new Error(
        "No field context set — ensure a 'When the user enters…' step ran before this assertion.",
      );
    }

    const { inputLocator } = fieldContext.value;
    await highlight(inputLocator, page, "verify");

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
  async ({ fieldContext, page }, expectedError: string) => {
    if (!fieldContext.value) {
      throw new Error(
        "No field context set — ensure a 'When the user enters…' step ran before this assertion.",
      );
    }

    const { inputLocator, errorLocator } = fieldContext.value;

    if (expectedError === "No error expected") {
      await highlight(inputLocator, page, "verify");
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
      await highlight(errorLocator, page, "verify");
      await expect(errorLocator).toHaveText(expectedError);
    } else {
      await highlight(inputLocator, page, "verify");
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
    await highlight(emailLink, page, "verify");
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveAttribute("href", `mailto:${expectedEmail}`);
  },
);

Then(
  "the LinkedIn link points to {string}",
  async ({ page }, expectedUrl: string) => {
    const link = page.getByLabel("LinkedIn");
    await highlight(link, page, "verify");
    await expect(link).toHaveAttribute("href", expectedUrl);
  },
);

Then(
  "the GitHub link points to {string}",
  async ({ page }, expectedUrl: string) => {
    const link = page.getByLabel("GitHub");
    await highlight(link, page, "verify");
    await expect(link).toHaveAttribute("href", expectedUrl);
  },
);
