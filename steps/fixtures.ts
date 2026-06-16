import { test as base, createBdd } from "playwright-bdd";
import type { Locator, Download, Page } from "@playwright/test";
import { showChapterTitle, extractExampleValues } from "./demo";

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
  _demoBddData: { bddFileData: unknown[]; uri: string };
  demoChapter: void;
};

export const test = base.extend<TestFixtures>({
  fieldContext: async ({}, use) => {
    await use({ value: null });
  },
  lastDownload: async ({}, use) => {
    await use({ value: null });
  },
  // Bridge fixture: captures $bddFileData and $uri (injected by playwright-bdd)
  // with a controlled any-cast so the rest of our fixtures stay fully typed.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  _demoBddData: async ({ $bddFileData, $uri }: any, use) => {
    await use({
      bddFileData: Array.isArray($bddFileData) ? ($bddFileData as unknown[]) : [],
      uri: typeof $uri === "string" ? $uri : "",
    });
  },
  demoChapter: [
    async ({ page, $testInfo, _demoBddData }, use) => {
      if (process.env.DEMO === "true") {
        const { bddFileData, uri } = _demoBddData;
        const titlePath = $testInfo.titlePath;
        const lastSegment = titlePath[titlePath.length - 1] ?? "";
        const isExample = /^Example\s*#?\d+$/i.test(lastSegment);
        // For outline examples: [..., featureName, scenarioOutlineName, "Example #N"]
        // For regular scenarios: [..., featureName, scenarioName]
        const feature = isExample
          ? (titlePath[titlePath.length - 3] ?? "")
          : (titlePath[titlePath.length - 2] ?? "");
        const scenario = isExample
          ? (titlePath[titlePath.length - 2] ?? "")
          : lastSegment;
        const exampleFields = isExample
          ? extractExampleValues(bddFileData, $testInfo.line, uri)
          : [];
        await showChapterTitle(page as Page, feature, scenario, exampleFields);
      }
      await use();
    },
    { auto: true },
  ],
});

export const { Given, When, Then } = createBdd(test);
