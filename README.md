# Playwright BDD Test Suite

A behaviour-driven end-to-end test suite for [paulyardley.com](https://paulyardley.com) built with **Playwright** and **playwright-bdd**. Tests are written in Gherkin (`.feature` files) and executed via auto-generated Playwright specs.

---

## Prerequisites

| Tool        | Version | Notes                                        |
| ----------- | ------- | -------------------------------------------- |
| **Node.js** | 18 LTS+ | Use `nvm` or install from https://nodejs.org |
| **npm**     | 9+      | Ships with Node.js                           |

The application under test runs on `http://localhost:4321` — ensure the dev server is started before running tests (see [Running Tests](#running-tests) below).

---

## Setup

```bash
# 1. Clone the repository
git clone https://github.com/pyardley/playwright-bdd-suite.git
cd playwright-bdd-suite

# 2. Install dependencies
npm ci

# 3. Install Playwright browsers (Chromium, Firefox, WebKit)
npx playwright install --with-deps
```

---

## Project Structure

```
playwright-bdd-suite/
├── features/               # Gherkin .feature files
│   ├── about.feature
│   ├── blog.feature
│   ├── contact.feature
│   ├── footer.feature
│   ├── header.feature
│   ├── home.feature
│   ├── portfolio.feature
│   ├── resume.feature
│   └── skills.feature
├── steps/                  # Step definitions
│   ├── fixtures.ts         # Shared fixtures & centralised createBdd()
│   ├── demo.ts             # Demo mode utilities (title cards, element highlights)
│   ├── common.steps.ts     # Navigation & generic steps
│   ├── contact.steps.ts    # Contact form validation steps
│   ├── footer.steps.ts     # Footer link assertion steps
│   ├── header.steps.ts     # Header/nav link assertion steps
│   ├── home.steps.ts       # Home page link assertion steps
│   └── resume.steps.ts     # Resume download steps
├── reporters/
│   └── demo-reporter.ts    # Custom reporter: organises demo video output
├── .features-gen/          # Auto-generated Playwright specs (git-ignored)
├── .github/workflows/      # GitHub Actions CI pipeline
├── plans/                  # Improvement plan documentation
├── playwright.config.ts    # Playwright & BDD configuration
├── tsconfig.json           # TypeScript configuration
└── package.json
```

---

## Running Tests

### Generate BDD specs (required after feature/step changes)

```bash
npx bddgen
```

This reads `features/**/*.feature` and `steps/**/*.ts` and generates Playwright spec files into `.features-gen/`.

### Run all tests (all browsers)

```bash
npx playwright test
```

Runs 58 tests across **7 browser projects**: Chromium, Firefox, WebKit, Mobile Chrome (Pixel 5), Mobile Safari (iPhone 12), Microsoft Edge, and Google Chrome.

### Run tests on a single browser

```bash
# Desktop Chromium only
npx playwright test --project chromium

# Desktop Firefox only
npx playwright test --project firefox

# Desktop Safari (WebKit) only
npx playwright test --project webkit

# Mobile Chrome (Pixel 5)
npx playwright test --project "Mobile Chrome"

# Mobile Safari (iPhone 12)
npx playwright test --project "Mobile Safari"

# Microsoft Edge
npx playwright test --project "Microsoft Edge"

# Google Chrome
npx playwright test --project "Google Chrome"
```

### Run tests by tag

Features are tagged for selective execution:

```bash
# Run only smoke tests (quick sanity checks)
npx playwright test --grep @smoke

# Run only regression tests (thorough validation)
npx playwright test --grep @regression

# Run tests for a specific page (runs all @smoke and @regression rows for that page)
npx playwright test --grep @contact
npx playwright test --grep @header
npx playwright test --grep @footer
npx playwright test --grep @home
npx playwright test --grep @blog
npx playwright test --grep @portfolio
npx playwright test --grep @resume
npx playwright test --grep @about
npx playwright test --grep @skills

# Run theme-related tests only
npx playwright test --grep @theme

# Narrow to a specific tier within a page
npx playwright test --grep "@contact.*@smoke"
npx playwright test --grep "@contact.*@regression"

# Combine tag + browser
npx playwright test --grep @smoke --project chromium
```

### Run a specific feature file

```bash
npx playwright test --grep "Footer Link Checking"
npx playwright test --grep "User Resume page"
```

### Run in headed mode (visible browser)

```bash
npx playwright test --headed --project chromium
```

### Run in UI mode (interactive debugging)

```bash
npx playwright test --ui
```

### Run with trace recording

```bash
npx playwright test --trace on --project chromium
```

### View the HTML report

```bash
npx playwright show-report
```

### Debug a specific test

```bash
npx playwright test --debug --grep @resume --project chromium
```

### Run in Demo mode

Demo mode produces a polished video recording of each scenario — useful for stakeholder walkthroughs and documentation.

```powershell
# PowerShell
$env:DEMO='true'; npx playwright test --project=demo features/contact.feature
```

```bash
# Bash / CI
DEMO=true npx playwright test --project=demo features/contact.feature
```

**What Demo mode does:**

- Records a video of every scenario (`video: 'on'`)
- Opens a visible browser (`headless: false`) with slowed interactions (`slowMo: 500ms`)
- Injects a full-screen title card at the start of each scenario's video showing the feature name and scenario name
- Highlights interactive elements (inputs, buttons, links) with a red outline before each action
- Organises output videos into meaningful folders (see [Video output](#video-output) below)

#### Video output

Videos are saved to `test-results/` with folder names derived from the feature, scenario, and browser:

**Scenario Outlines** — all examples grouped in one folder, each video named by example number:

```
test-results/
└── contact-Contact-Email-with-valid-and-invalid-details-demo/
    ├── Example-1.webm
    ├── Example-2.webm
    └── Example-3.webm
```

**Regular scenarios** — one folder per scenario:

```
test-results/
└── contact-Contact-Message-with-valid-details-gets-sent-demo/
    └── video.webm
```

---

## Tags Reference

| Tag              | Scope                     | Features                               |
| ---------------- | ------------------------- | -------------------------------------- |
| `@smoke`         | Quick sanity checks       | All features except contact validation |
| `@regression`    | Thorough validation       | Contact form field validation          |
| `@contact`       | Contact page tests        | Form validation, email, social links   |
| `@contact-links` | Contact page social links | LinkedIn, GitHub links on contact page |
| `@header`        | Header navigation         | All header nav links                   |
| `@footer`        | Footer navigation         | All footer nav links                   |
| `@home`          | Home page                 | CTA links across sections              |
| `@blog`          | Blog page                 | Article link verification              |
| `@portfolio`     | Portfolio page            | Project link verification              |
| `@resume`        | Resume page               | PDF download                           |
| `@about`         | About page                | Page loads with correct heading        |
| `@skills`        | Skills page               | Page loads with correct heading        |
| `@theme`         | Theme/dark mode           | Light mode default verification        |

---

## Techniques & Patterns Used

### Behaviour-Driven Development (BDD)

- **Gherkin syntax** — Features written in natural language using `Feature`, `Scenario`, `Scenario Outline`, `Background`, `Given`/`When`/`Then`, and `Examples` tables
- **playwright-bdd** — Bridges Gherkin features to Playwright test runner, auto-generating spec files via `npx bddgen`
- **User story descriptions** — Each feature includes `As a… I want… So that…` for stakeholder readability

### Playwright Test Framework

- **Cross-browser testing** — 7 browser projects including desktop (Chromium, Firefox, WebKit, Edge, Chrome) and mobile (Pixel 5, iPhone 12)
- **Parallel execution** — `fullyParallel: true` runs tests concurrently across workers
- **Auto-retrying assertions** — Uses Playwright's web-first assertions (`toHaveAttribute`, `toBeVisible`, `toContainText`) that auto-retry until timeout
- **Semantic locators** — Prefers `getByRole()`, `getByLabel()` over CSS selectors for resilience against styling changes
- **Download handling** — Resume test captures download events via `page.waitForEvent("download")` and verifies filename/path
- **Mobile-responsive testing** — Header step detects `isMobile` fixture and tests the hamburger menu on mobile viewports
- **Screenshot on failure** — Configured via `screenshot: "only-on-failure"` for post-mortem debugging
- **Trace recording** — `trace: "on-first-retry"` captures a full execution trace on test retries

### Custom Playwright Fixtures

- **`fieldContext`** — Per-test fixture storing the current form field's input and error locators, avoiding shared mutable module-level state that would cause race conditions in parallel test runs
- **`lastDownload`** — Per-test fixture for passing download objects between steps without monkey-patching the `page` object
- **`demoChapter`** — Auto-use fixture (active when `DEMO=true`) that injects a full-screen title card into the page DOM before each scenario runs; the card appears in the recorded video
- **Centralised `createBdd()`** — Single `steps/fixtures.ts` module exports `Given`, `When`, `Then` bound to the custom test instance

### Demo Mode

- **Title cards** — `showChapterTitle()` in `steps/demo.ts` injects a dark full-screen overlay with the feature and scenario names using `page.evaluate()`, waits 2.5 s, then removes it; the overlay is rendered within the page viewport and appears in the video recording
- **Element highlighting** — `highlight()` in `steps/demo.ts` adds a red CSS outline and glow to a locator before each interaction, waits 600 ms, then removes the styles; it is a no-op when `DEMO` is not set so it adds zero overhead to normal runs
- **Custom reporter** — `reporters/demo-reporter.ts` implements Playwright's `Reporter` interface; in `onTestEnd` (after the video file is finalised) it renames the test output directory to a human-readable name and, for Scenario Outlines, consolidates all example videos into one shared folder named after the scenario

### Test Organisation

- **Tag-based filtering** — `@smoke` for quick CI gates, `@regression` for thorough runs, page-specific tags for targeted debugging
- **Background blocks** — Shared `Given` navigation steps defined once per feature, not repeated in every scenario
- **Scenario Outlines with Examples** — Data-driven tests for form validation (name, email, subject, message) with multiple valid/invalid inputs
- **Consistent third-person voice** — All steps use "the user" phrasing for uniformity

### Form Validation Testing

- **Browser native validation** — Detects `validationMessage` from `HTMLInputElement` for required-field checks
- **Custom error messages** — Asserts against `#field-error` elements for application-level validation
- **Regex pattern matching** — Handles cross-browser differences in native validation messages (e.g. "fill in" vs "fill out")
- **XSS & injection testing** — Verifies dangerous characters (`<script>`, `{}`, `\\`) are rejected
- **Internationalisation** — Tests accented characters (François, L'Hôtel-résumé) in form inputs

### CI/CD

- **GitHub Actions** — Automated pipeline runs on push/PR to `main`/`master`, installs deps, runs tests, and uploads the HTML report as an artifact (retained 30 days)

---

## Configuration

Key settings in `playwright.config.ts`:

| Setting         | Value                   | Purpose                              |
| --------------- | ----------------------- | ------------------------------------ |
| `baseURL`       | `http://localhost:4321` | Target application URL               |
| `fullyParallel` | `true`                  | Run tests concurrently               |
| `headless`      | `true`                  | No visible browser by default        |
| `locale`        | `en-GB`                 | Browser locale                       |
| `timezoneId`    | `Europe/London`         | Browser timezone                     |
| `screenshot`    | `only-on-failure`       | Capture screenshots for failed tests |
| `trace`         | `on-first-retry`        | Record trace on retry                |
| `retries` (CI)  | `2`                     | Retry failed tests twice in CI       |
| `workers` (CI)  | `1`                     | Single worker in CI for stability    |
| `reporter`      | `html`, `list`, `demo-reporter` | HTML report + console output + demo video organiser |
| `DEMO` env var  | `true` / unset          | Activates Demo mode (video, highlights, title cards) |

---

## License

ISC
