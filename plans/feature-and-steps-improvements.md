# Feature & Step File Improvement Plan

## 1. Feature File Issues

### 1.1 Structural / Syntax Bugs

| #   | File                                             | Issue                                                                                             | Fix                                                             |
| --- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1   | [`footer.feature`](features/footer.feature:4)    | `Scenario:` used with `Examples:` table — should be `Scenario Outline:`                           | Change to `Scenario Outline:`                                   |
| 2   | [`header.feature`](features/header.feature:4)    | Same issue — `Scenario:` with `Examples:` table                                                   | Change to `Scenario Outline:`                                   |
| 3   | [`home.feature`](features/home.feature:4)        | Same issue — `Scenario:` with `Examples:` table                                                   | Change to `Scenario Outline:`                                   |
| 4   | [`contact.feature`](features/contact.feature:65) | `Scenario Outline:` used but no angle-bracket placeholders in steps — should be plain `Scenario:` | Change to `Scenario:`                                           |
| 5   | [`contact.feature`](features/contact.feature:71) | Same issue — `Scenario Outline:` with no placeholders                                             | Change to `Scenario:`                                           |
| 6   | [`header.feature`](features/header.feature:8)    | Inconsistent `Examples:` indentation (1 space vs 2 spaces elsewhere)                              | Normalise to 2-space indent                                     |
| 7   | [`home.feature`](features/home.feature:6)        | `<section>` not wrapped in quotes in the step — inconsistent with other angle-bracket params      | Wrap as `"<section>"` or leave bare `{int}` — but be consistent |

### 1.2 All Features Tagged `@ignore`

Every feature except [`resume.feature`](features/resume.feature:1) is tagged `@ignore`, which means [`playwright.config.ts`](playwright.config.ts:33) line `grepInvert: /@ignore/` **skips them all**. Only the resume test actually runs.

**Recommendation:** Remove `@ignore` from features that are ready to run, or introduce granular tags like `@wip`, `@smoke`, `@regression` so you can selectively include/exclude.

### 1.3 Missing `@tags` for Filtering

No feature uses tags beyond `@ignore`. Adding tags enables targeted test runs:

```gherkin
@smoke @contact
Feature: User Field Verification on Contacts page and links
```

### 1.4 Repetitive `Given` Navigation

Every scenario in [`contact.feature`](features/contact.feature) repeats `Given the user is on the "contact" page`. Use a `Background:` block instead:

```gherkin
Feature: User Field Verification on Contacts page and links

  Background:
    Given the user is on the "contact" page

  Scenario Outline: Contact Name with valid and invalid details
    When the user enters name "<name>"
    ...
```

This also applies to [`footer.feature`](features/footer.feature), [`header.feature`](features/header.feature), and [`home.feature`](features/home.feature).

### 1.5 Feature Descriptions Are Missing

Features lack a description block explaining purpose and context. Adding a short sentence after the `Feature:` line improves readability for non-technical stakeholders:

```gherkin
Feature: User Field Verification on Contacts page and links
  As a visitor to the website
  I want the contact form to validate my input
  So that I receive clear feedback when I make mistakes
```

### 1.6 Missing Feature Files

There are no `.feature` files for:

- **About** page — referenced in header/footer link tables
- **Skills** page — referenced in header/footer link tables

Consider adding at least smoke-level feature files for these pages.

---

## 2. Step File Issues

### 2.1 Shared Mutable State in [`contact.steps.ts`](steps/contact.steps.ts:12)

```typescript
let fieldContext: FieldContext | null = null;
```

Module-level mutable state is **shared across parallel tests**, causing race conditions when `fullyParallel: true` is set in [`playwright.config.ts`](playwright.config.ts:24).

**Fix:** Use playwright-bdd's `World` / test fixtures to store per-scenario state, or use Playwright's `test.extend` to create a custom fixture.

### 2.2 Monkey-Patching `page` in [`resume.steps.ts`](steps/resume.steps.ts:19)

```typescript
(page as any).lastDownload = download;
```

This bypasses TypeScript's type system and is fragile. Use a shared fixture or World context instead:

```typescript
// In a fixture file
type DownloadContext = { lastDownload?: Download };
```

### 2.3 Duplicated `createBdd()` Calls

Every step file independently calls `const { Given, When, Then } = createBdd();`. While functional, if you later need a custom World/fixture, you would need to update every file. Consider creating a shared module:

```typescript
// steps/fixtures.ts
import { createBdd } from "playwright-bdd";
export const { Given, When, Then } = createBdd();
```

### 2.4 Unused Imports

- [`header.steps.ts`](steps/header.steps.ts:2): imports `Locator` but never uses it
- [`contact.steps.ts`](steps/contact.steps.ts:2): imports `Locator` at the top level — used only in the interface, could be a type-only import
- [`footer.steps.ts`](steps/footer.steps.ts:4): imports `Given, When` but only uses `Then`
- [`home.steps.ts`](steps/home.steps.ts:4): imports `Given, When` but only uses `Then`

### 2.5 Unused Step Parameter in [`resume.steps.ts`](steps/resume.steps.ts:6)

```typescript
When("I click the {string} link", async ({ page }) => {
```

The `{string}` parameter is captured in the pattern but never used in the callback. Either use the parameter to make the step generic, or hardcode the step text.

### 2.6 Inconsistent Step Voice

- [`resume.feature`](features/resume.feature:5) uses first person: `When I click the "Download PDF" link`
- All other features use third person: `When the user enters name...`

**Recommendation:** Standardise on one voice — third person (`the user`) is more common in BDD.

### 2.7 Hardcoded Locator Strategies

[`common.steps.ts`](steps/common.steps.ts:26) uses `a.block` as a CSS selector:

```typescript
const projectLink = currentArticle.locator("a.block");
```

This is tightly coupled to a Tailwind CSS utility class. If the styling changes, the test breaks. Prefer semantic locators like `getByRole('link')` where possible.

### 2.8 Sequential Link Checking in [`common.steps.ts`](steps/common.steps.ts:17)

The `all the article links work` step clicks each link, navigates, then goes back — this is slow and fragile. Consider using `page.request` or `Promise.all` with fetch to verify link targets without full navigation, or at least verify `href` attributes without clicking.

### 2.9 Error Assertion Logic Complexity in [`contact.steps.ts`](steps/contact.steps.ts:89)

The `error message {string} should be displayed` step mixes regex pattern matching, plain text matching, and browser validation messages in one step. This makes failures hard to diagnose. Consider splitting into separate steps:

- `Then no error should be displayed`
- `Then the validation message matches {string}`
- `Then the error message {string} should be displayed`

---

## 3. Summary of Recommended Changes

```mermaid
graph TD
    A[Feature Files] --> B[Fix Scenario vs Scenario Outline]
    A --> C[Add Background blocks]
    A --> D[Remove or replace @ignore tags]
    A --> E[Add Feature descriptions]
    A --> F[Add missing About and Skills features]
    A --> G[Standardise step voice]

    H[Step Files] --> I[Eliminate shared mutable state]
    H --> J[Remove monkey-patching of page]
    H --> K[Centralise createBdd call]
    H --> L[Remove unused imports]
    H --> M[Use semantic locators]
    H --> N[Simplify error assertion step]
    H --> O[Use captured step parameters]
```

---

## 4. Proposed Todo List

1. Fix `Scenario:` → `Scenario Outline:` in footer, header, home features
2. Fix `Scenario Outline:` → `Scenario:` in contact feature lines 65 and 71
3. Add `Background:` blocks to contact, footer, header, home features
4. Add feature descriptions to all `.feature` files
5. Remove `@ignore` tags and add meaningful tags like `@smoke`, `@regression`
6. Standardise step voice to third person across all features
7. Create shared `steps/fixtures.ts` with centralised `createBdd()` export
8. Replace `fieldContext` module-level state with a fixture-based approach
9. Replace `(page as any).lastDownload` with a proper fixture
10. Remove unused imports from all step files
11. Use the captured `{string}` parameter in [`resume.steps.ts`](steps/resume.steps.ts:6)
12. Replace `a.block` CSS selector with a semantic locator in [`common.steps.ts`](steps/common.steps.ts:26)
13. Refactor article link checking to avoid full navigation per link
14. Split complex error assertion step into focused steps
15. Add feature files for About and Skills pages
