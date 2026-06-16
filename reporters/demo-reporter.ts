import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";
import fs from "fs";
import path from "path";

function sanitize(s: string): string {
  return s
    .replace(/[^\w ]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export default class DemoReporter implements Reporter {
  onTestEnd(test: TestCase, result: TestResult): void {
    if (process.env.DEMO !== "true") return;

    const videoAttachment = result.attachments.find((a) => a.name === "video");
    if (!videoAttachment?.path) return;

    const currentDir = path.dirname(videoAttachment.path);
    if (!fs.existsSync(currentDir)) return;

    const titlePath = test.titlePath();
    const featureName = path
      .basename(test.location.file)
      .replace(/\.feature\.spec\.js$/, "");
    const exampleTitle = titlePath[titlePath.length - 1] ?? "";
    const scenario = sanitize(titlePath[titlePath.length - 2] ?? "").slice(0, 55);
    const project = test.parent.project()?.name ?? "demo";
    const parentDir = path.dirname(currentDir);

    const isScenarioOutline = /^Example\s*#?\d+$/i.test(exampleTitle);

    if (isScenarioOutline) {
      // Group all examples for this scenario into one folder.
      // Each video is renamed to e.g. "Example-1.webm".
      const scenarioDir = path.join(
        parentDir,
        [featureName, scenario, project].filter(Boolean).join("-"),
      );
      fs.mkdirSync(scenarioDir, { recursive: true });

      const destFile = path.join(scenarioDir, `${sanitize(exampleTitle)}.webm`);
      try {
        fs.renameSync(videoAttachment.path, destFile);
        fs.rmSync(currentDir, { recursive: true, force: true });
      } catch {
        // Leave original folder intact if the move fails
      }
    } else {
      // Regular scenario: rename the folder to a meaningful name.
      const newName = [featureName, scenario, project].filter(Boolean).join("-");
      let newDir = path.join(parentDir, newName);
      let suffix = 1;
      while (fs.existsSync(newDir)) {
        newDir = path.join(parentDir, `${newName}-${suffix++}`);
      }
      try {
        fs.renameSync(currentDir, newDir);
      } catch {
        // Rename may fail across volumes — leave the original folder untouched
      }
    }
  }
}
