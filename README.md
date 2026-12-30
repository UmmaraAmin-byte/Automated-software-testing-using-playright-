# Automated Software Testing using Playwright: UpLinq

Final Lab Project for Automated Software Testing: **Design and Implementation of an Automated
Testing Framework Using Playwright.** The application under test is **UpLinq**, an explainable
recruitment platform (Final Year Project, React + FastAPI + PostgreSQL).

This repository contains **only the test framework**. UpLinq itself is a private repository, so the
tests here run against a locally running copy of UpLinq.

- Playwright Test 1.66.1 with TypeScript
- 267 tests in 8 projects: Chromium, Firefox, WebKit, Pixel 7, iPhone 14, iPad, API, plus sign-in setup
- Page Object Model (11 classes), custom fixtures, JSON/CSV data-driven tests, saved sessions
- Network mocking, REST API tests (GET, POST, PUT, PATCH, DELETE), visual regression, responsive tests
- Codegen recording, Playwright MCP with the Planner, Generator and Healer agents
- Screenshots, video and HTML report for every run; traces on failure

## What is covered

| Folder | Topic |
|---|---|
| `tests/01-fundamentals` | First tests: page title, hero, health endpoint |
| `tests/02-locators` | CSS selectors, XPath, role/label/text locators, chaining and filtering |
| `tests/03-actions` | fill, type, select, click, switch, keyboard, hover, focus, file upload, dialogs, radio buttons |
| `tests/04-assertions` | toBeVisible, toBeHidden, toBeEnabled/Disabled, toHaveText/Value/Attribute/Count/URL, soft assertions, expect.poll |
| `tests/05-sync` | auto-waiting, waitForResponse, waitForURL, waitForLoadState, locator.waitFor |
| `tests/06-navigation` | goto, links, sidebar per role, back, forward, reload, 404 |
| `tests/07-hooks` | beforeAll, beforeEach, afterEach, afterAll, serial mode |
| `tests/08-pom-e2e` | Page Object Model journeys for recruiter, candidate and administrator, including the real matching engine |
| `tests/09-data-driven` | JSON and CSV driven tests, and regression tests for the defects this suite found (DEF-01 to DEF-03) |
| `tests/10-auth` | saved sessions per role (storageState), role checks, session switching |
| `tests/11-network` | page.route mocking: fulfil, empty, 500, abort, delay, modify, AI boundary, request observation |
| `tests/12-api` | REST API tests with GET, POST, PUT, PATCH and DELETE |
| `tests/13-visual` | visual regression with toHaveScreenshot (baselines in `tests/__screenshots__`) |
| `tests/14-responsive` | Pixel 7, iPhone 14, iPad and explicit breakpoints |
| `tests/15-codegen` | a raw Codegen recording and its refactored version |
| `tests/16-ai-generated` | tests made by the Playwright Planner and Generator agents, fixed by the Healer agent |
| `tests/17-ai-live` | the AI tailoring feature tested against the real Groq model (skipped when no key is set) |
| `viva/` | the 8 most important tests with a comment on every step, plus 3 tests that fail on purpose |

Tags: `@smoke`, `@regression`, `@api`, `@visual`, `@responsive`, `@pom`, `@data-driven`, `@network`, `@auth`, `@codegen`, `@ai-generated`, `@defect` and others. Run a tag with `npx playwright test --grep @smoke`.

## Structure

```
playwright.config.ts        8 projects, reporters, evidence (screenshot, video, trace), visual settings
playwright.viva.config.ts   runs only the viva/ folder
pages/                      Page Object Model: BasePage + 10 screens
fixtures/auth.setup.ts      signs in each role once and saves the session (storageState)
fixtures/test-fixtures.ts   custom fixtures: api, users, recruiterPage, candidatePage, adminPage, page objects, openJob, confirmedResumeId
utils/                      typed REST client, unique test data
test-data/                  JSON, CSV and a synthetic resume (no real personal data)
tests/01 ... tests/17       the suite, one folder per topic
tests/__screenshots__/      approved visual baselines, one set per operating system (linux, win32)
specs/                      test plan written by the Playwright Planner agent
ai/                         MCP bridge, Healer log, MCP call log, original Generator output
.claude/agents/             Planner, Generator and Healer agent definitions
viva/                       8 commented tests and a failure demo
```

## Running the tests

1. Start UpLinq (from its own repository): PostgreSQL, the FastAPI backend on port 8000 and the
   React frontend on port 5173. The tests use UpLinq's seeded demo users.
2. In this folder:

```bash
npm ci
npx playwright install
npx playwright test                       # all 267 tests
npx playwright test --project=chromium    # one browser
npx playwright test --grep @smoke         # one tag
npx playwright test --ui                  # UI mode
npx playwright show-report                # HTML report
npx playwright test -c playwright.viva.config.ts   # the 8 viva tests
```

Other addresses can be set with `BASE_URL` and `API_URL`. With `START_SERVERS=1` and `UPLINQ_DIR`
pointing at the UpLinq checkout, Playwright starts the backend and frontend itself. The live Groq
test needs `GROQ_API_KEY` in UpLinq's `.env`; without it the test is reported as skipped.

## Continuous integration

`.github/workflows/ci.yml` type-checks every test and lists the whole suite on each push, so a broken
test file is caught here. Because UpLinq is private, the full browser runs happen in UpLinq's own
GitHub Actions pipeline (PostgreSQL service, backend, frontend, then this suite in the Playwright
Docker image, in 4 parallel jobs) and on the developer laptop. Their results are in the lab report.

## Results

See the lab report for the full results, the requirements traceability matrix, the defect reports and
screenshots. The defects this suite found in UpLinq (DEF-01 to DEF-03) were fixed and are now
guarded by tests in `tests/09-data-driven/defects.spec.ts`.
