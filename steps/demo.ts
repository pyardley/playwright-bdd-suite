import type { Locator, Page } from "@playwright/test";
import fs from "fs";
import path from "path";

export type ExampleField = { label: string; value: string };

export async function showChapterTitle(
  page: Page,
  feature: string,
  scenario: string,
  exampleFields: ExampleField[] = []
): Promise<void> {
  const escHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const escapedFeature = escHtml(feature);
  const escapedScenario = escHtml(scenario);
  const escapedFields = exampleFields.map((f) => ({
    label: escHtml(f.label),
    value: escHtml(f.value),
  }));

  await page.evaluate(
    ([f, s, fields]) => {
      const fieldsHtml =
        (fields as { label: string; value: string }[]).length > 0
          ? `<div style="margin:1.5rem 0 0;font-size:1.23rem;opacity:.6;line-height:2.1;font-family:monospace;max-width:80%;word-break:break-word;text-align:left;border-left:2px solid rgba(255,255,255,.2);padding-left:1rem">${(fields as { label: string; value: string }[]).map((fld) => `${fld.label} = ${fld.value}`).join("<br>")}</div>`
          : "";
      const el = document.createElement("div");
      el.id = "__demo-chapter";
      el.style.cssText = [
        "position:fixed;top:0;left:0;width:100%;height:100%;",
        "background:#1a1a2e;color:#eee;z-index:2147483647;",
        "display:flex;flex-direction:column;align-items:center;justify-content:center;",
        "font-family:system-ui,sans-serif;text-align:center;padding:2rem;box-sizing:border-box;",
      ].join("");
      el.innerHTML = `
        <p style="font-size:1rem;opacity:.6;margin:0 0 .4rem;text-transform:uppercase;letter-spacing:.12em">Feature</p>
        <h1 style="font-size:2rem;margin:0 0 2.5rem;font-weight:600">${f as string}</h1>
        <p style="font-size:1rem;opacity:.6;margin:0 0 .4rem;text-transform:uppercase;letter-spacing:.12em">Scenario</p>
        <h2 style="font-size:1.4rem;margin:0;font-weight:400;opacity:.9">${s as string}</h2>
        ${fieldsHtml}
      `;
      document.body.appendChild(el);
    },
    [escapedFeature, escapedScenario, escapedFields] as [
      string,
      string,
      { label: string; value: string }[],
    ]
  );
  await page.waitForTimeout(2500);
  await page.evaluate(() =>
    document.getElementById("__demo-chapter")?.remove()
  );
}

function getExampleHeaders(uri: string, pickleLine: number): string[] {
  try {
    const featurePath = path.resolve(process.cwd(), uri);
    const lines = fs.readFileSync(featurePath, "utf-8").split("\n");
    // Scan backwards from the row just above the data row to find Examples:
    for (let i = pickleLine - 2; i >= 0; i--) {
      if (lines[i].trim().toLowerCase().startsWith("examples")) {
        return (lines[i + 1] ?? "")
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim())
          .filter(Boolean);
      }
    }
  } catch {
    // File unreadable — fall through to empty array
  }
  return [];
}

export function extractExampleValues(
  bddFileData: unknown[],
  testLine: number,
  uri: string
): ExampleField[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const testData = (bddFileData as any[]).find(
    (d) => d.pwTestLine === testLine
  );
  if (!testData) return [];

  const headers = getExampleHeaders(uri, testData.pickleLine as number);

  const values: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  for (const step of (testData.steps ?? []) as any[]) {
    if (step.isBg) continue;
    for (const arg of step.stepMatchArguments ?? []) {
      values.push(arg.group?.value ?? '""');
    }
  }

  if (headers.length === 0) {
    return values.map((value, i) => ({ label: `param${i + 1}`, value }));
  }
  return headers.map((label, i) => ({ label, value: values[i] ?? '""' }));
}

const STYLES = {
  action: { outline: "3px solid #e63946", shadow: "0 0 0 6px rgba(230,57,70,.3)" },
  verify: { outline: "3px solid #2a9d8f", shadow: "0 0 0 6px rgba(42,157,143,.3)" },
};

export async function highlight(
  locator: Locator,
  page: Page,
  type: "action" | "verify" = "action",
  ms = 600
): Promise<void> {
  if (process.env.DEMO !== "true") return;
  const { outline, shadow } = STYLES[type];
  await locator.evaluate(
    (el, styles) => {
      const e = el as HTMLElement;
      e.style.outline = styles.outline;
      e.style.boxShadow = styles.shadow;
      e.style.transition = "outline .1s, box-shadow .1s";
    },
    { outline, shadow }
  );
  await page.waitForTimeout(ms);
  await locator.evaluate((el) => {
    const e = el as HTMLElement;
    e.style.outline = "";
    e.style.boxShadow = "";
    e.style.transition = "";
  });
}
