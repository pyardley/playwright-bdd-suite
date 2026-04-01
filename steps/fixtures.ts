import { test as base, createBdd } from "playwright-bdd";
import type { Locator, Download } from "@playwright/test";

/**
 * Per-scenario state shared between steps via Playwright fixtures.
 * This avoids module-level mutable state that causes race conditions
 * when tests run in parallel.
 */
export interface FieldContext {
  inputLocator: Locator;
  errorLocator: Locator;
}

export type TestFixtures = {
  fieldContext: { value: FieldContext | null };
  lastDownload: { value: Download | null };
};

export const test = base.extend<TestFixtures>({
  fieldContext: async ({}, use) => {
    await use({ value: null });
  },
  lastDownload: async ({}, use) => {
    await use({ value: null });
  },
});

export const { Given, When, Then } = createBdd(test);
