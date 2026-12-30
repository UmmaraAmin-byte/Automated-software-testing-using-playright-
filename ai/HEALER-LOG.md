# Playwright Healer agent log (20 Dec 2026)

Agent definition: `.claude/agents/playwright-test-healer.md` (created by `npx playwright init-agents --loop=claude`).
Tools used through the Playwright Test MCP server (`npx playwright run-test-mcp-server`): `test_run`, `test_debug`,
`browser_snapshot`. Every call and result is in `ai/logs/mcp-calls.jsonl`.

## Run 1: `test_run` on tests/16-ai-generated (project chromium)

4 passed (3 auth setup + seed), 3 failed:

| Test | Error |
|---|---|
| keyword search narrows results to the matching job | `locator.fill: Timeout` waiting for textbox "Keywords" |
| job type filter with no matching jobs shows the empty state | same |
| a new application appears as Submitted on My Applications | `locator.click: Timeout` waiting for link "View details of E2E Python" |

## `test_debug` on "keyword search narrows results to the matching job"

Paused on error with `Page URL: about:blank` and an empty snapshot.

## Root causes and fixes

| Id | Root cause | Fix |
|---|---|---|
| H-01 | The Generator wrote `async ({ page })`. The seed's state (signed-in candidate, Job search open) exists only while the MCP session runs; a fresh test starts on about:blank with no session. | Use the project's custom fixtures `candidatePage` (signed in) and navigate to `/jobs/search`, exactly as the seed does. |
| H-02 | Recorded data was hard-coded: the job title `E2E Python Intern mxvzul89s7e4` was created by the seed for that one session only. | Use the `openJob` fixture and `openJob.title`, so every run uses the job it just created. |
| H-03 | `getByText('job found')` would also match "0 jobs found"/"10 jobs found". | Assert the exact text `1 job found`. |
| H-04 | `getByRole('link', { name: 'View details of E2E Python' })` matches every E2E job (strict-mode risk); `getByRole('cell', { name: 'Submitted' }).first()` may check another application's row. | Full accessible name with the job title; scope the status cell to the row that holds the job's link. |

## Run 2: `test_run` after healing

7 passed (3 setup + seed + 3 healed tests), 0 failed.
