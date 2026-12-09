# SauceDemo QA Homework

Manual test design, exploratory testing and UI automation for
[SauceDemo](https://www.saucedemo.com/).

| Part | Deliverable |
|---|---|
| 1 – Manual testing | [`ManualTestCases.feature`](ManualTestCases.feature) – 1 positive, 2 negative (one is a 3-row outline), 1 edge case, in Gherkin |
| 2 – Exploratory testing | [`BugReport.md`](BugReport.md) – one reproducible defect with severity/priority rationale |
| 3 – UI automation | Playwright + TypeScript in [`tests/`](tests) and [`src/`](src) |

## Running the automation

Requirements: Node.js 20+.

```bash
npm install
npx playwright install chromium   # add --with-deps on a fresh Linux box
npm test                          # headless
npm run test:headed               # run in a maximized Chromium window
npm run report                    # open the HTML report after a run
npm run typecheck                 # TypeScript check without running anything
```

The HTML report lists each `test.step` with its result and timing.

CI: `.github/workflows/playwright.yml` runs the type-check and the suite on every push.

### Configuration (optional environment variables)

| Variable | Purpose | Default |
|---|---|---|
| `BASE_URL` | Site under test | `https://www.saucedemo.com` |
| `SAUCE_USERNAME` / `SAUCE_PASSWORD` | Force specific credentials instead of scraping them | unset |

## The automated scenario

`tests/purchase-flow.spec.ts` is one end-to-end test with named `test.step` sections, so the
report shows where each part of the flow succeeds or fails.

1. Read the standard-user credentials from the login page and log in.
2. Find the live highest- and lowest-priced products and add both.
3. Remove the highest-priced product and verify only the lowest-priced product remains.
4. Sort by *Name (A to Z)*, verify the displayed order, and add the last product.
5. Open the cart, verify its contents, enter checkout information, and check the overview.
6. Finish the order and verify the confirmation.
7. Verify the cart badge and cart page are empty.
8. Log out and verify the login page is shown.

## Design decisions

- **Credentials are not hard-coded.** The task warns they may change, and the login page
  publishes them, so `src/utils/credentials.ts` scrapes the standard user and shared password
  from `data-test="login-credentials"` / `login-password`. Environment variables override this.
- **Products are never hard-coded either.** Highest/lowest price and "last item A–Z" are computed
  from what the page actually shows, so the test survives catalogue or price changes.
- **Page Object Model** (`src/pages`) keeps selectors out of the test; the spec reads like the
  assignment. A custom fixture (`tests/fixtures.ts`) injects the page objects.
- **Resilient locators:** `data-test` attributes (configured as the test-id attribute) and
  role-based locators; no XPath, no fixed sleeps – only Playwright auto-waiting and web-first
  assertions.
- **Verification beyond the minimum:** sort order is checked independently of the UI sort, and
  the checkout overview total is compared with the sum of the selected prices.
- **Test data** lives in `src/data`, price parsing helpers in `src/utils`.
